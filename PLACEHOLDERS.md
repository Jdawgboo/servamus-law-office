# Information required from Servamus Law Office

No firm facts have been invented. Everything below is a placeholder in square brackets (e.g. `[Partner Name 01 — Placeholder]`). Replace it in the listed file, or through the CMS at `/admin`.

## Firm & contact — `content/site.json`
- [ ] Office address (all lines)
- [ ] General email: `email` (display) and `emailHref` (actual address; turns it into a link)
- [ ] Telephone: `phone` (display) and `phoneHref` (international digits, e.g. `+441234567890`)
- [ ] Office days and hours
- [ ] Map embed URL (`mapEmbedUrl`) and directions link (`directionsUrl`)
- [ ] Recruitment email (`recruitmentEmail` / `recruitmentEmailHref`)
- [ ] LinkedIn company page URL (`social.linkedin`)
- [ ] Set `prelaunch` to `false` at launch

## Homepage — `content/home.json`, `content/we-are.json`
- [ ] Firm introduction paragraph (introduction → body)
- [ ] "We Are Experienced": partners' professional journeys
- [ ] "We Are Committed": client-relationship statement
- [ ] Approve or replace all provisional brand copy (hero line, statements, ledes). It is written as brand language and makes no factual claims, but it needs the firm's approval.

## The Firm — `content/firm.json`
- [ ] Firm introduction and positioning (overview → body)
- [ ] Confirm the values the firm actually adopts. Six are proposed; remove any that don't apply.
- [ ] Firm history (or set the section aside until it is supplied)
- [ ] Confirm the philosophy wording for *We Serve / We Protect / We Prevail*

## Practice areas — `content/practice-areas/*.json` (six placeholder files)
For each area, supply:
- [ ] Title and summary
- [ ] Introductory statement
- [ ] Description of work
- [ ] Specific services
- [ ] Types of matters handled
- [ ] Sectors and jurisdictions

Delete or add files to match the firm's actual practice.

## People — `content/people/*.json` (six placeholder files: 2 partners, 2 senior associates, 2 associates)
For each lawyer, supply:
- [ ] Full name
- [ ] Designation
- [ ] Category (`partner` / `counsel` / `senior-associate` / `associate`)
- [ ] Portrait (4:5, consistent art direction; see below)
- [ ] Short biography and full biography
- [ ] Areas of expertise and linked practice areas
- [ ] Professional experience
- [ ] Education and qualifications
- [ ] Memberships
- [ ] Selected matters (only where disclosure is permitted)
- [ ] Speaking engagements
- [ ] Languages
- [ ] Direct email, telephone and LinkedIn

## Insights — `content/insights/*.json` (seven demonstration files)
- [ ] Replace the demonstration articles with real publications. They are flagged `"demo": true` and labelled on the page. Delete the demo files once real content exists.

## Careers — `content/careers.json`, `content/vacancies/`
- [ ] Introduction to working at Servamus
- [ ] Professional culture and its three principles
- [ ] Internship programme: description, eligibility, duration and application window
- [ ] Expected response time and interview format (application process)
- [ ] Current vacancies, if any

## Legal pages — `content/legal.json`
- [ ] Privacy Policy: entity details, legal bases, retention, sharing, rights and contact
- [ ] Website Disclaimer: confirm the wording and add regulator/bar registration details
- [ ] Terms of Use: limitation of liability and governing law
- [ ] Cookie Policy: update if analytics or a map embed are enabled
- [ ] "Last updated" dates

These templates must be reviewed and approved by the firm before publication.

## Imagery
Place files in `public/images/` and reference them from content.

**Lawyer portraits**
- Consistent soft daylight
- Pale neutral background
- Head and shoulders, eye-line at the upper third
- Restrained, monochrome-leaning grade
- 4:5 ratio, at least 1200 × 1500px

**Architectural or office photography**
Replaces the architectural placeholders on The Firm, the homepage "We Are Independent" section, Careers and article images. Use:
- Facades
- Stairwells
- Light on stone or glass
- Interiors

Avoid gavels, scales, courtrooms and handshakes.

## Brand
- [ ] Approve the provisional wordmark and monogram (`public/brand/`), or supply final logo artwork

## Technical configuration (see README §6–8)
- [ ] Form delivery: Resend API key and addresses, or webhook URLs
- [ ] `NEXT_PUBLIC_SITE_URL` (production domain)
- [ ] Decap CMS repository and authentication
- [ ] Optional: Plausible analytics domain
