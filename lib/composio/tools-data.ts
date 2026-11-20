/**
 * Top 20 External Tools Registry for TaskDeck powered by Composio.
 * Provides metadata, icons, categories, scopes, and supported actions for seamless agent orchestration.
 */

export interface ComposioToolItem {
  slug: string;
  name: string;
  category: "Communication" | "Productivity" | "Developer" | "CRM" | "Storage" | "Finance" | "Social" | "Media";
  description: string;
  brandColor: string;
  iconName: string; // Lucide or custom icon key
  popularActions: string[];
  scopes: string[];
  authType: "oauth2" | "api_key";
  requiresAccountIdentifier?: boolean;
  identifierLabel?: string;
  identifierPlaceholder?: string;
}

export const TOP_20_COMPOSIO_TOOLS: ComposioToolItem[] = [
  {
    slug: "gmail",
    name: "Gmail",
    category: "Communication",
    description: "Read, draft, and send emails, organize threads, and triage urgent messages via Google Workspace.",
    brandColor: "#EA4335",
    iconName: "mail",
    popularActions: ["Send Email", "Read Inbox", "Draft Message", "Search Threads"],
    scopes: ["https://www.googleapis.com/auth/gmail.send", "https://www.googleapis.com/auth/gmail.readonly"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "Google Account Email",
    identifierPlaceholder: "your.name@gmail.com",
  },
  {
    slug: "googlecalendar",
    name: "Google Calendar",
    category: "Productivity",
    description: "Schedule team meetings, manage appointments, check real-time participant availability, and manage agendas.",
    brandColor: "#4285F4",
    iconName: "calendar",
    popularActions: ["Create Event", "List Upcoming Events", "Check Availability", "Update Meeting"],
    scopes: ["https://www.googleapis.com/auth/calendar.events", "https://www.googleapis.com/auth/calendar.readonly"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "Google Account Email",
    identifierPlaceholder: "your.name@company.com",
  },
  {
    slug: "slack",
    name: "Slack",
    category: "Communication",
    description: "Send channel announcements, direct messages, broadcast automated incident alerts, and sync team discussions.",
    brandColor: "#4A154B",
    iconName: "message-square",
    popularActions: ["Send Channel Message", "Send DM", "Read Channel History", "Set Status"],
    scopes: ["chat:write", "channels:read", "users:read", "incoming-webhook"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "Slack Workspace Domain",
    identifierPlaceholder: "workspace.slack.com",
  },
  {
    slug: "notion",
    name: "Notion",
    category: "Productivity",
    description: "Create documents, update databases, append research summaries, and structure team knowledge bases.",
    brandColor: "#000000",
    iconName: "book-open",
    popularActions: ["Create Page", "Query Database", "Append Block", "Search Pages"],
    scopes: ["pages:write", "databases:read", "blocks:write"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "Notion Workspace / Email",
    identifierPlaceholder: "workspace-name or email",
  },
  {
    slug: "github",
    name: "GitHub",
    category: "Developer",
    description: "Manage code repositories, create issues, open pull requests, review commits, and trigger CI/CD workflows.",
    brandColor: "#24292F",
    iconName: "github",
    popularActions: ["Create Issue", "Create Pull Request", "List Repositories", "Get Commit Logs"],
    scopes: ["repo", "user", "workflow", "read:org"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "GitHub Username / Org",
    identifierPlaceholder: "octocat",
  },
  {
    slug: "googledrive",
    name: "Google Drive",
    category: "Storage",
    description: "Search documents, upload reports, organize assets into shared drives, and manage file permissions.",
    brandColor: "#1FA463",
    iconName: "hard-drive",
    popularActions: ["Upload File", "Search Files", "Get File Metadata", "Share Folder"],
    scopes: ["https://www.googleapis.com/auth/drive.file", "https://www.googleapis.com/auth/drive.readonly"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "Google Account Email",
    identifierPlaceholder: "drive.user@gmail.com",
  },
  {
    slug: "googlesheets",
    name: "Google Sheets",
    category: "Productivity",
    description: "Read spreadsheet rows, append metrics, create financial models, and update operational trackers.",
    brandColor: "#0F9D58",
    iconName: "table",
    popularActions: ["Append Row", "Read Range", "Create Spreadsheet", "Update Cell"],
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "Google Account Email",
    identifierPlaceholder: "sheets.analyst@company.com",
  },
  {
    slug: "discord",
    name: "Discord",
    category: "Communication",
    description: "Send community alerts, broadcast release notes to channels, manage server webhooks, and moderate chats.",
    brandColor: "#5865F2",
    iconName: "disc",
    popularActions: ["Send Message", "Create Channel", "Manage Roles", "List Members"],
    scopes: ["bot", "messages.read", "webhook.incoming"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "Discord Server Name / ID",
    identifierPlaceholder: "Developers Guild",
  },
  {
    slug: "twitter",
    name: "Twitter / X",
    category: "Social",
    description: "Post tweets, monitor mentions, schedule launch updates, track engagement metrics, and analyze social sentiment.",
    brandColor: "#1DA1F2",
    iconName: "twitter",
    popularActions: ["Post Tweet", "Search Mentions", "Get User Profile", "Like Tweet"],
    scopes: ["tweet.read", "tweet.write", "users.read"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "X Handle (@username)",
    identifierPlaceholder: "@founder",
  },
  {
    slug: "linear",
    name: "Linear",
    category: "Developer",
    description: "Create and prioritize engineering issues, organize roadmaps, assign teammates, and synchronize git branches.",
    brandColor: "#5E6AD2",
    iconName: "check-circle-2",
    popularActions: ["Create Issue", "List Issues", "Update State", "Search Projects"],
    scopes: ["issues:create", "issues:read"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "Linear Workspace Key",
    identifierPlaceholder: "eng-team",
  },
  {
    slug: "jira",
    name: "Jira Software",
    category: "Developer",
    description: "Track sprint tasks, create bug reports, transition Kanban tickets, and manage enterprise project portfolios.",
    brandColor: "#0052CC",
    iconName: "trello",
    popularActions: ["Create Ticket", "Transition Issue", "Search JQL", "Add Comment"],
    scopes: ["write:jira-work", "read:jira-work"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "Atlassian Site Subdomain",
    identifierPlaceholder: "mycompany.atlassian.net",
  },
  {
    slug: "trello",
    name: "Trello",
    category: "Productivity",
    description: "Manage visual project boards, move cards across stages, assign deadlines, and attach files to tasks.",
    brandColor: "#0079BF",
    iconName: "layout",
    popularActions: ["Create Card", "Move Card", "List Lists", "Add Checklist"],
    scopes: ["read", "write"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "Trello User / Board ID",
    identifierPlaceholder: "user@domain.com",
  },
  {
    slug: "asana",
    name: "Asana",
    category: "Productivity",
    description: "Organize cross-functional projects, set milestones, track dependencies, and automate team task handoffs.",
    brandColor: "#F06A6A",
    iconName: "check-square",
    popularActions: ["Create Task", "Complete Task", "List Projects", "Add Subtask"],
    scopes: ["default"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "Asana Workspace Email",
    identifierPlaceholder: "pm@org.com",
  },
  {
    slug: "hubspot",
    name: "HubSpot CRM",
    category: "CRM",
    description: "Sync contacts, create sales pipeline deals, log customer emails, and trigger marketing nurture workflows.",
    brandColor: "#FF7A59",
    iconName: "users",
    popularActions: ["Create Contact", "Create Deal", "Get Pipeline", "Log Meeting"],
    scopes: ["crm.objects.contacts.write", "crm.objects.deals.write"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "HubSpot Portal ID / Email",
    identifierPlaceholder: "portal-12345678",
  },
  {
    slug: "salesforce",
    name: "Salesforce",
    category: "CRM",
    description: "Enterprise CRM operations: manage leads, query customer accounts, forecast revenue, and update opportunities.",
    brandColor: "#00A1E0",
    iconName: "cloud",
    popularActions: ["Create Lead", "Update Account", "Query SOQL", "Get Opportunities"],
    scopes: ["api", "refresh_token"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "Salesforce Instance Domain",
    identifierPlaceholder: "org.my.salesforce.com",
  },
  {
    slug: "airtable",
    name: "Airtable",
    category: "Productivity",
    description: "Build custom relational databases, insert structured rows, update views, and manage editorial calendars.",
    brandColor: "#FCB400",
    iconName: "database",
    popularActions: ["Create Record", "List Records", "Update Field", "Search View"],
    scopes: ["data.records:read", "data.records:write"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "Airtable Base ID",
    identifierPlaceholder: "appXXXXXXXXXXXXXX",
  },
  {
    slug: "zoom",
    name: "Zoom",
    category: "Communication",
    description: "Instant video meeting generation, calendar scheduling, recording retrieval, and attendee management.",
    brandColor: "#2D8CFF",
    iconName: "video",
    popularActions: ["Create Meeting", "List Meetings", "Get Recording", "Invite User"],
    scopes: ["meeting:write", "meeting:read"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "Zoom Account Email",
    identifierPlaceholder: "host@company.com",
  },
  {
    slug: "spotify",
    name: "Spotify",
    category: "Media",
    description: "Control background audio, queue deep work focus tracks, search playlists, and trigger study ambiance.",
    brandColor: "#1DB954",
    iconName: "music",
    popularActions: ["Play Track", "Search Music", "Create Playlist", "Get Currently Playing"],
    scopes: ["user-modify-playback-state", "playlist-modify-public"],
    authType: "oauth2",
    requiresAccountIdentifier: true,
    identifierLabel: "Spotify Username / Profile",
    identifierPlaceholder: "spotify_user",
  },
  {
    slug: "stripe",
    name: "Stripe",
    category: "Finance",
    description: "Monitor subscription revenue, list recent charges, generate invoice checkout links, and inspect MRR.",
    brandColor: "#635BFF",
    iconName: "credit-card",
    popularActions: ["Create Payment Link", "List Charges", "Get Customer", "Retrieve Invoice"],
    scopes: ["read_write"],
    authType: "api_key",
    requiresAccountIdentifier: true,
    identifierLabel: "Stripe Account ID or Email",
    identifierPlaceholder: "acct_1XXXXXXXXXXXXXXX",
  },
  {
    slug: "supabase",
    name: "Supabase",
    category: "Developer",
    description: "Connect to Postgres, query database tables, manage file storage buckets, and execute edge microservices.",
    brandColor: "#3ECF8E",
    iconName: "server",
    popularActions: ["Execute Query", "Insert Row", "List Storage", "Invoke Function"],
    scopes: ["all"],
    authType: "api_key",
    requiresAccountIdentifier: true,
    identifierLabel: "Project Reference ID",
    identifierPlaceholder: "abcdefghijklmno",
  },
];

export function getComposioToolBySlug(slug: string): ComposioToolItem | undefined {
  const normalized = slug.toLowerCase().replace(/[^a-z0-9]/g, "");
  return TOP_20_COMPOSIO_TOOLS.find(
    (t) => t.slug.toLowerCase().replace(/[^a-z0-9]/g, "") === normalized
  );
}

export function detectRequiredComposioTool(text: string): ComposioToolItem | null {
  const lower = text.toLowerCase();

  // 1. Gmail
  if (
    lower.includes("gmail") ||
    lower.includes("send email") ||
    lower.includes("send an email") ||
    lower.includes("check my email") ||
    lower.includes("read inbox") ||
    lower.includes("forward email") ||
    lower.includes("inbox") ||
    lower.includes("draft email")
  ) {
    return getComposioToolBySlug("gmail") || null;
  }

  // 2. Google Calendar
  if (
    lower.includes("calendar") ||
    lower.includes("schedule a meeting") ||
    lower.includes("schedule meeting") ||
    lower.includes("book a call") ||
    lower.includes("my schedule") ||
    lower.includes("upcoming events") ||
    lower.includes("google calendar")
  ) {
    return getComposioToolBySlug("googlecalendar") || null;
  }

  // 3. Slack
  if (
    lower.includes("slack") ||
    lower.includes("post to slack") ||
    lower.includes("send a slack") ||
    lower.includes("slack channel") ||
    lower.includes("notify channel") ||
    lower.includes("#general") ||
    lower.includes("#announcements")
  ) {
    return getComposioToolBySlug("slack") || null;
  }

  // 4. Notion
  if (
    lower.includes("notion") ||
    lower.includes("notion page") ||
    lower.includes("create page in notion") ||
    lower.includes("save to notion") ||
    lower.includes("publish to notion") ||
    lower.includes("notion database")
  ) {
    return getComposioToolBySlug("notion") || null;
  }

  // 5. GitHub
  if (
    lower.includes("github") ||
    lower.includes("create issue") ||
    lower.includes("create a github issue") ||
    lower.includes("open a pr") ||
    lower.includes("pull request") ||
    lower.includes("github repo")
  ) {
    return getComposioToolBySlug("github") || null;
  }

  // 6. Google Sheets
  if (
    lower.includes("sheet") ||
    lower.includes("google sheet") ||
    lower.includes("add a row to sheet") ||
    lower.includes("append to spreadsheet") ||
    lower.includes("spreadsheet")
  ) {
    return getComposioToolBySlug("googlesheets") || null;
  }

  // 7. Google Drive
  if (
    lower.includes("google drive") ||
    lower.includes("gdrive") ||
    lower.includes("upload to drive") ||
    lower.includes("search drive")
  ) {
    return getComposioToolBySlug("googledrive") || null;
  }

  // 8. Discord
  if (lower.includes("discord") || lower.includes("discord channel") || lower.includes("discord server")) {
    return getComposioToolBySlug("discord") || null;
  }

  // 9. Twitter / X
  if (
    lower.includes("tweet") ||
    lower.includes("twitter") ||
    lower.includes("post on x") ||
    lower.includes("post on twitter")
  ) {
    return getComposioToolBySlug("twitter") || null;
  }

  // 10. Linear
  if (lower.includes("linear") || lower.includes("linear issue") || lower.includes("linear ticket")) {
    return getComposioToolBySlug("linear") || null;
  }

  // 11. Jira
  if (lower.includes("jira") || lower.includes("jira ticket") || lower.includes("jira issue")) {
    return getComposioToolBySlug("jira") || null;
  }

  // 12. Trello
  if (lower.includes("trello") || lower.includes("trello card") || lower.includes("trello board")) {
    return getComposioToolBySlug("trello") || null;
  }

  // 13. Asana
  if (lower.includes("asana") || lower.includes("asana task")) {
    return getComposioToolBySlug("asana") || null;
  }

  // 14. HubSpot
  if (lower.includes("hubspot") || lower.includes("crm contact") || lower.includes("sales deal")) {
    return getComposioToolBySlug("hubspot") || null;
  }

  // 15. Salesforce
  if (lower.includes("salesforce") || lower.includes("crm lead")) {
    return getComposioToolBySlug("salesforce") || null;
  }

  // 16. Airtable
  if (lower.includes("airtable") || lower.includes("airtable base") || lower.includes("airtable record")) {
    return getComposioToolBySlug("airtable") || null;
  }

  // 17. Zoom
  if (lower.includes("zoom") || lower.includes("zoom meeting") || lower.includes("zoom link")) {
    return getComposioToolBySlug("zoom") || null;
  }

  // 18. Spotify
  if (lower.includes("spotify") || lower.includes("spotify playlist") || lower.includes("play song on spotify")) {
    return getComposioToolBySlug("spotify") || null;
  }

  // 19. Stripe
  if (lower.includes("stripe") || lower.includes("stripe payment") || lower.includes("stripe invoice") || lower.includes("mrr")) {
    return getComposioToolBySlug("stripe") || null;
  }

  // 20. Supabase
  if (lower.includes("supabase") || lower.includes("supabase db") || lower.includes("supabase query")) {
    return getComposioToolBySlug("supabase") || null;
  }

  return null;
}