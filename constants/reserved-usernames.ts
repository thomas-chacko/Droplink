// Usernames that collide with app routes or system names. Lowercase only.
export const RESERVED_USERNAMES = new Set<string>([
    "admin", "administrator", "superadmin", "moderator", "system", "root", "null", "undefined",
    "api", "auth", "login", "logout", "signup", "dashboard", "settings", "profile", "links",
    "theme", "themes", "upload", "user", "users", "me", "billing", "pricing", "analytics",
    "support", "help", "contact", "about", "privacy", "terms", "cookies", "faq", "announcements",
    "r", "www", "static", "images", "videos", "docs", "robots", "sitemap", "manifest", "favicon",
    "droplink", "team", "teams", "api-keys", "v1", "webhooks", "cron", "health",
]);
