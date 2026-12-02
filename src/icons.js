import layout_dashboard from "lucide-static/icons/layout-dashboard.svg?raw";
import scan_search from "lucide-static/icons/scan-search.svg?raw";
import chart_no_axes_combined from "lucide-static/icons/chart-no-axes-combined.svg?raw";
import bell_ring from "lucide-static/icons/bell-ring.svg?raw";
import file_text from "lucide-static/icons/file-text.svg?raw";
import log_in from "lucide-static/icons/log-in.svg?raw";
import log_out from "lucide-static/icons/log-out.svg?raw";
import lock_keyhole from "lucide-static/icons/lock-keyhole.svg?raw";
import globe from "lucide-static/icons/globe.svg?raw";
import calendar_days from "lucide-static/icons/calendar-days.svg?raw";
import activity from "lucide-static/icons/activity.svg?raw";
import layers from "lucide-static/icons/layers.svg?raw";
import timer from "lucide-static/icons/timer.svg?raw";
import list_checks from "lucide-static/icons/list-checks.svg?raw";
import check from "lucide-static/icons/check.svg?raw";
import circle_dot from "lucide-static/icons/circle-dot.svg?raw";
import chevron_right from "lucide-static/icons/chevron-right.svg?raw";
import search from "lucide-static/icons/search.svg?raw";
import x from "lucide-static/icons/x.svg?raw";
import menu from "lucide-static/icons/menu.svg?raw";
import radio_tower from "lucide-static/icons/radio-tower.svg?raw";
import external_link from "lucide-static/icons/external-link.svg?raw";
import circle_alert from "lucide-static/icons/circle-alert.svg?raw";
import crosshair from "lucide-static/icons/crosshair.svg?raw";
import fingerprint from "lucide-static/icons/fingerprint.svg?raw";
import notebook_tabs from "lucide-static/icons/notebook-tabs.svg?raw";
import sliders_horizontal from "lucide-static/icons/sliders-horizontal.svg?raw";
import plus from "lucide-static/icons/plus.svg?raw";
import mail from "lucide-static/icons/mail.svg?raw";
import map_pin from "lucide-static/icons/map-pin.svg?raw";
import refresh_cw from "lucide-static/icons/refresh-cw.svg?raw";
import list_filter from "lucide-static/icons/list-filter.svg?raw";
const icons = {
  "layout-dashboard": layout_dashboard,
  "scan-search": scan_search,
  "chart-no-axes-combined": chart_no_axes_combined,
  "bell-ring": bell_ring,
  "file-text": file_text,
  "log-in": log_in,
  "log-out": log_out,
  "lock-keyhole": lock_keyhole,
  globe: globe,
  "calendar-days": calendar_days,
  activity: activity,
  layers: layers,
  timer: timer,
  "list-checks": list_checks,
  check: check,
  "circle-dot": circle_dot,
  "chevron-right": chevron_right,
  search: search,
  x: x,
  menu: menu,
  "radio-tower": radio_tower,
  "external-link": external_link,
  "circle-alert": circle_alert,
  crosshair: crosshair,
  fingerprint: fingerprint,
  "notebook-tabs": notebook_tabs,
  "sliders-horizontal": sliders_horizontal,
  plus: plus,
  mail: mail,
  "map-pin": map_pin,
  "refresh-cw": refresh_cw,
  "list-filter": list_filter,
};
export const icon = (name) =>
  '<span class="icon" aria-hidden="true">' + icons[name] + "</span>";
