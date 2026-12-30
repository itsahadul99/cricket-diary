# Player image sources — legal route
- Primary: Wikimedia Commons photos resolved at runtime via Wikipedia pageimages + Commons extmetadata. Only CC/Public-domain licensed files are displayed; artist, licence and source link are shown. Images are hotlinked from Wikimedia, not stored in this repo.
- Google Images scraping is not used (no licence/rights).
- TheSportsDB was rejected for public launch on free tier: its terms limit free API to development/testing, commercial/published use needs paid plan, and artwork with unknown Creative Commons status must not be used publicly. Paid plan still does not clear third-party photo rights.
- CricketData/Sportmonks image rights require paid/commercial terms verification before use.
- Fallback: designed initials avatar. User profile photos come from auth provider metadata or user upload to Supabase Storage.
Sources: https://www.thesportsdb.com/docs_terms_of_use.php ; Wikimedia Commons file pages linked per image.
