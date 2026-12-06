/** Where a click on an event happened; the first one in a session becomes the journey's `entry_point`. */
export type EventSource =
  | 'bar'
  | 'frame'
  | 'drawer'
  | 'map'
  | 'search'
  | 'dialog'
  | 'event_page'
  | 'similar'
  | 'dashboard'
  | 'organizer_page'
  /** A shared or reloaded address that opens the event by itself. */
  | 'link';

/** Events about the site as a whole, with their own parameters. */
export interface SiteEvents {
  month_change: { direction: 'previous' | 'next'; via: 'arrows' | 'dock' };
  day_open: { hidden_count: number };
  map_open: { place: 'month' | 'search' };
  filter_change: { filter: string; value: string; action: 'add' | 'remove' };
  filters_clear: Record<string, never>;
  locality_change: { radius_km: number; method: 'search' | 'geolocation' | 'radius' };
  search: { search_term: string; results_count: number };
  search_suggestion_click: { kind: 'keyword' | 'recent' | 'organizer' | 'venue' };
  sign_up: { method: 'email_link' | 'demo' };
  login: { method: 'email_link' | 'demo' };
  logout: Record<string, never>;
  auth_dialog_open: { reason: 'save' | 'contact' | 'bar' };
  conversation_open: { unread: number };
  notifications_open: { count: number };
  notification_click: { kind: string };
  profile_save: { fields_changed: string };
  account_delete: Record<string, never>;
  venue_map_open: Record<string, never>;
  transit_lines_open: Record<string, never>;
  faq_open: { question_index: number };
  gallery_open: { photo_index: number };
}

/** Events about one event: they carry its parameters and journey, plus these. */
export interface EventEvents {
  event_hover: Record<string, never>;
  event_details_open: { source: EventSource };
  learn_more_click: { source: EventSource };
  directions_click: { source: EventSource };
  similar_event_click: Record<string, never>;
  save_event: { source: EventSource };
  unsave_event: { source: EventSource };
  contact_click: { source: EventSource };
  message_sent: { message_length: number };
  saved_event_open: Record<string, never>;
}
