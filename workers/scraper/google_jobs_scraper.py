import os
import re
import time
import json
import urllib.parse
from dataclasses import dataclass, asdict
from typing import List, Dict, Optional

import requests
from bs4 import BeautifulSoup
from dotenv import load_dotenv
from urllib.robotparser import RobotFileParser


# Load environment
load_dotenv()

SCRAPERAPI_KEY = os.getenv("SCRAPERAPI_KEY", "1d6e24991d77b861f231b45422789da9")
SCRAPERAPI_ENDPOINT = os.getenv("SCRAPERAPI_ENDPOINT", "http://api.scraperapi.com")
SCRAPERAPI_RENDER_DEFAULT = os.getenv("SCRAPERAPI_RENDER", "false").lower() in ("1", "true", "yes")
REQUEST_DELAY_SEC = float(os.getenv("REQUEST_DELAY_SEC", "2.0"))
TIMEOUT_SEC = int(os.getenv("TIMEOUT_SEC", "30"))
USER_AGENT = os.getenv(
    "SCRAPER_USER_AGENT",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0 Safari/537.36",
)

EMAIL_REGEX = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")


@dataclass
class ScrapedJob:
    title: str
    company: Optional[str]
    location: Optional[str]
    description: str
    requirements: Optional[str]
    contact_emails: List[str]
    job_url: str
    salary: Optional[str]
    posted_date: Optional[str]
    source_url: str
    source_type: str
    crawled_at: str


class RobotsCache:
    def __init__(self):
        self.cache: Dict[str, RobotFileParser] = {}

    def allowed(self, url: str, user_agent: str = "*") -> bool:
        try:
            parsed = urllib.parse.urlparse(url)
            base = f"{parsed.scheme}://{parsed.netloc}"
            if base not in self.cache:
                rfp = RobotFileParser()
                rfp.set_url(urllib.parse.urljoin(base, "/robots.txt"))
                try:
                    rfp.read()
                except Exception:
                    # If robots cannot be read, default to not allowed for Google, allowed for others
                    if parsed.netloc.endswith("google.com"):
                        return False
                    return True
                self.cache[base] = rfp
            return self.cache[base].can_fetch(user_agent, url)
        except Exception:
            return False


def scraperapi_get(url: str, **kwargs) -> requests.Response:
    params = kwargs.pop("params", {})
    params.update({
        "api_key": SCRAPERAPI_KEY,
        "url": url,
        "country_code": kwargs.pop("country_code", "eu"),
        "keep_headers": "true",
        "render": "true" if kwargs.pop("render", SCRAPERAPI_RENDER_DEFAULT) else "false",
    })
    headers = kwargs.pop("headers", {})
    headers.setdefault("User-Agent", USER_AGENT)
    resp = requests.get(SCRAPERAPI_ENDPOINT, params=params, headers=headers, timeout=TIMEOUT_SEC, **kwargs)
    resp.raise_for_status()
    return resp


def extract_text(soup: BeautifulSoup) -> str:
    # Remove scripts/styles
    for tag in soup(["script", "style", "noscript"]):
        tag.decompose()
    text = soup.get_text(" ", strip=True)
    return re.sub(r"\s+", " ", text)


def extract_emails(text: str) -> List[str]:
    return sorted(set(EMAIL_REGEX.findall(text)))


def guess_company(soup: BeautifulSoup, fallback_domain: str) -> Optional[str]:
    og_site = soup.find("meta", attrs={"property": "og:site_name"})
    if og_site and og_site.get("content"):
        return og_site["content"].strip()
    meta_co = soup.find("meta", attrs={"name": "company"})
    if meta_co and meta_co.get("content"):
        return meta_co["content"].strip()
    title = soup.title.string.strip() if soup.title and soup.title.string else None
    if title:
        parts = [p.strip() for p in title.split("|")]
        if len(parts) > 1:
            return parts[-1]
    domain = fallback_domain.split(":")[0]
    if domain.startswith("www."):
        domain = domain[4:]
    return domain


def parse_job_page(target_url: str, html: str) -> ScrapedJob:
    soup = BeautifulSoup(html, "html.parser")
    text = extract_text(soup)

    # Basic heuristics
    h1 = soup.find("h1")
    title = h1.get_text(strip=True) if h1 else (soup.title.get_text(strip=True) if soup.title else "Job Posting")

    # Try to find salary and location via microcopy patterns
    salary_match = re.search(r"(€|EUR|£|GBP|\$)\s?\d[\d,.]*(?:\s?-\s?(€|EUR|£|GBP|\$)?\s?\d[\d,.]*)?", text)
    salary = salary_match.group(0) if salary_match else None

    location = None
    for lbl in ["Location:", "Based in", "Lieu:", "Standort:"]:
        m = re.search(lbl + r"\s*([^\n\r|]+)", text, flags=re.IGNORECASE)
        if m:
            location = m.group(1).strip()
            break

    requirements = None
    for lbl in ["Requirements", "What you bring", "Profil", "Anforderungen"]:
        if lbl.lower() in text.lower():
            requirements = lbl
            break

    emails = extract_emails(text)

    company = guess_company(soup, urllib.parse.urlparse(target_url).netloc)

    return ScrapedJob(
        title=title,
        company=company,
        location=location,
        description=text[:20000],  # cap
        requirements=requirements,
        contact_emails=emails,
        job_url=target_url,
        salary=salary,
        posted_date=None,
        source_url=target_url,
        source_type="job_page",
        crawled_at=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    )


def crawl_urls(urls: List[str], robots: RobotsCache, *, render: bool = False, country_code: str = "eu") -> List[Dict]:
    out: List[Dict] = []
    for url in urls:
        try:
            if not robots.allowed(url, user_agent="*"):
                print(f"[robots] Disallowed by robots.txt: {url}")
                continue
            resp = scraperapi_get(url, render=render, country_code=country_code)
            job = parse_job_page(url, resp.text)
            out.append(asdict(job))
            time.sleep(REQUEST_DELAY_SEC)
        except requests.HTTPError as e:
            print(f"[error] HTTP {e.response.status_code} {url}")
        except Exception as e:
            print(f"[error] {url}: {e}")
    return out


def google_query_to_urls(query: str, country_code: str = "eu", num_pages: int = 1) -> List[str]:
    # Note: Respect Google robots/ToS. This method checks robots and aborts if disallowed.
    q = urllib.parse.quote_plus(query)
    base = f"https://www.google.com/search?q={q}&hl=en"
    robots = RobotsCache()
    if not robots.allowed(base, user_agent="*"):
        print("[robots] Google disallows scraping search results. Skipping Google queries.")
        return []

    urls: List[str] = []
    for page in range(num_pages):
        start = page * 10
        url = f"{base}&start={start}"
        try:
            resp = scraperapi_get(url, country_code=country_code)
            soup = BeautifulSoup(resp.text, "html.parser")
            for a in soup.select("a"):
                href = a.get("href", "")
                if href.startswith("/url?" ):
                    qs = urllib.parse.parse_qs(urllib.parse.urlparse(href).query)
                    target = qs.get("q", [None])[0]
                    if not target:
                        continue
                    # Filter likely job pages
                    if any(x in target for x in ["/careers", "/jobs", "boards.greenhouse.io", "jobs.lever.co", "workable.com", "join.com", "smartrecruiters.com", "job"]):
                        urls.append(target)
            time.sleep(REQUEST_DELAY_SEC)
        except Exception as e:
            print(f"[error] Google results page: {e}")
            break
    # Deduplicate while preserving order
    seen = set()
    dedup = []
    for u in urls:
        if u not in seen:
            seen.add(u)
            dedup.append(u)
    return dedup


def main():
    import argparse

    parser = argparse.ArgumentParser(description="Scrape job pages via ScraperAPI")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--urls", nargs="*", help="List of job page URLs to crawl")
    group.add_argument("--urls-file", help="Path to file with URLs (one per line)")
    parser.add_argument("--google-query", help="Optional Google query to discover job pages (will only run if robots allows)")
    parser.add_argument("--google-pages", type=int, default=1, help="Number of Google result pages to scan")
    parser.add_argument("--country", default="eu", help="ScraperAPI country code (default: eu)")
    parser.add_argument("--render", action="store_true", help="Enable JS rendering via ScraperAPI")
    parser.add_argument("--out", default="scraped_jobs.json", help="Output JSON path")

    args = parser.parse_args()

    if not SCRAPERAPI_KEY:
        raise RuntimeError("SCRAPERAPI_KEY is required. Set it in environment or .env")

    robots = RobotsCache()

    crawl_list: List[str] = []
    if args.urls:
        crawl_list.extend(args.urls)
    if args.urls_file:
        with open(args.urls_file, "r", encoding="utf-8") as f:
            crawl_list.extend([line.strip() for line in f if line.strip()])

    if args.google_query:
        discovered = google_query_to_urls(args.google_query, country_code=args.country, num_pages=args.google_pages)
        crawl_list.extend(discovered)

    # Dedup
    seen = set()
    crawl_list = [u for u in crawl_list if not (u in seen or seen.add(u))]

    results = crawl_urls(crawl_list, robots, render=args.render or SCRAPERAPI_RENDER_DEFAULT, country_code=args.country)

    with open(args.out, "w", encoding="utf-8") as f:
        json.dump({"items": results, "count": len(results)}, f, ensure_ascii=False, indent=2)

    print(f"Wrote {len(results)} items to {args.out}")


if __name__ == "__main__":
    main()
