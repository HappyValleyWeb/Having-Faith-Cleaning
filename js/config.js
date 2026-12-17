---
---
{%- assign c = site.data.calendar -%}
{%- assign names = "Sunday,Monday,Tuesday,Wednesday,Thursday,Friday,Saturday" | split: "," -%}
{%- capture closed -%}{% for n in names %}{% if c.closed_weekdays contains n %}{{ forloop.index0 }},{% endif %}{% endfor %}{%- endcapture -%}
{%- assign closed = closed | split: "," -%}
/* Settings for Having Faith Cleaning. Built from _data/calendar.yml, which Stephanie edits at /admin. Edit that file, not this one. */
window.HFC = {
  // Days Stephanie can't take new jobs. They show crossed out on the calendar.
  // Example: bookedDays: ["2026-12-24", "2026-12-25"]
  bookedDays: [{% for d in c.booked_days %}"{{ d | date: "%Y-%m-%d" }}"{% unless forloop.last %}, {% endunless %}{% endfor %}],

  // Weekdays she never works. 0 = Sunday, 1 = Monday ... 6 = Saturday.
  // Example: closedWeekdays: [0]
  closedWeekdays: [{{ closed | join: ", " }}],

  // How many months ahead people can pick from.
  monthsAhead: {{ c.months_ahead | default: 3 }},

  // Google Analytics ID (G-XXXXXXX). Only loads after a visitor says yes to cookies.
  analyticsId: ""
};
