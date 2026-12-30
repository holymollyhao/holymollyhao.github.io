---
layout: page
permalink: /blog/
title: Blogs
description: Research essays and interactive notes on AI for structural biology and scientific foundation models.
nav: true
nav_order: 3
---

<div class="blogs-page">
  {% assign all_tags = '' | split: '' %}
  {% for post in site.posts %}
    {% for t in post.tags %}
      {% unless all_tags contains t %}
        {% assign all_tags = all_tags | push: t %}
      {% endunless %}
    {% endfor %}
  {% endfor %}

  {% if all_tags.size > 0 %}
    <div class="blogs-filter-bar" role="toolbar" aria-label="Filter posts by tag">
      <button type="button" class="blogs-filter-pill is-active" data-filter="all">All ({{ site.posts | size }})</button>
      {% for t in all_tags %}
        <button type="button" class="blogs-filter-pill" data-filter="{{ t | downcase }}">#{{ t }}</button>
      {% endfor %}
    </div>
  {% endif %}

  <div class="blogs-surface">
    {% include blogs_list.liquid show_tags=true %}
  </div>
</div>

<script>
  (function () {
    var pills = document.querySelectorAll(".blogs-filter-pill");
    var items = document.querySelectorAll(".blogs-page .blogs-list-item");
    if (!pills.length || !items.length) return;
    pills.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-filter") || "all";
        pills.forEach(function (p) { p.classList.toggle("is-active", p === btn); });
        items.forEach(function (li) {
          var tags = (li.getAttribute("data-tags") || "").split(",");
          li.style.display = f === "all" || tags.indexOf(f) !== -1 ? "" : "none";
        });
      });
    });
  })();
</script>
