# Scraper Worker (ScraperAPI + Python)

This worker crawls job pages via ScraperAPI, extracts job details and emails, and writes a JSON file.

It respects robots.txt (will skip disallowed sources like Google search results) and rate limits requests.

## Requirements
- Python 3.10+
- A ScraperAPI key

## Setup
1. Create and activate a virtual environment (Windows PowerShell):
```
python -m venv .venv
. .venv\Scripts\Activate.ps1
```

2. Install dependencies:
```
pip install -r requirements.txt
```

3. Configure environment:
- Copy `.env` and set your `SCRAPERAPI_KEY` (pre-filled with your provided key for dev).

## Usage
- Crawl explicit URLs:
```
python google_jobs_scraper.py --urls https://boards.greenhouse.io/<company>/jobs/<id> https://jobs.lever.co/<company>/<id>
```

- Load URLs from a file:
```
python google_jobs_scraper.py --urls-file urls.txt --out scraped_jobs.json
```

- (Optional) Try discovery via Google query (will only run if robots allows):
```
python google_jobs_scraper.py --google-query "site:greenhouse.io Berlin Engineer" --google-pages 1 --out scraped_jobs.json
```

Output structure:
```
{
  "items": [ { ...job fields... } ],
  "count": N
}
```

## Fields
- title, company, location, description, requirements, contact_emails, job_url, salary, posted_date, source_url, source_type, crawled_at

## Notes
- Keep request volume low and be polite. Default delay: 2s between requests.
- For production, integrate this worker with your queue (e.g., BullMQ/Redis) and persist results to PostgreSQL via the backend.
