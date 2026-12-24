---
name: django-best-practices
description: Use when writing or changing Django code: models and migrations, views, forms, URLs, templates, queries, settings, security and tests. Covers the habits that prevent N+1 queries, broken migrations, unsafe templates and leaked secrets.
---

# Django best practices

Check what the project already does (sibling apps, naming, class-based or function-based views) and follow it. These are defaults for when nothing exists yet.

## Models and migrations

- Give every model `__str__`, and `Meta.ordering` only when a default order is really needed.
- Choose `on_delete` on purpose: `CASCADE` for owned children, `PROTECT` for things that must not vanish, `SET_NULL` (with `null=True`) for optional links.
- Use `choices` with `models.TextChoices` instead of loose strings.
- Add `db_index=True` / `Meta.indexes` for fields you filter or order by often; `unique=True` for natural keys.
- Never edit a migration that was already applied. Change the model, run `makemigrations`, then `migrate`. Keep each migration small.
- A new non-null column needs a `default`, or add it as nullable first.

## Queries

- Avoid N+1: `select_related()` for ForeignKey/OneToOne, `prefetch_related()` for reverse and many-to-many, before looping.
- `exists()` instead of `len(qs) > 0`, `count()` instead of `len(qs)`, `.only()`/`.values()` when you need a few columns.
- Do not query inside a template loop; compute in the view.
- Wrap multi-step writes in `transaction.atomic()`.

## Views, forms and URLs

- `get_object_or_404()` instead of try/except `DoesNotExist` in views.
- Validate input with a `Form`/`ModelForm`, never by reading `request.POST` by hand. After a successful POST `redirect()` (post/redirect/get).
- Paginate lists (`Paginator` or `paginate_by`).
- Name every URL (`name="note-detail"`) and use `reverse()` / `{% url %}`; set `app_name` in each app's `urls.py` to namespace them. Never hard-code paths.
- Protect views with `login_required` / `LoginRequiredMixin` and check object ownership (`filter(owner=request.user)`), not only that the user is logged in.

## Templates

- Keep autoescaping on. Never `|safe` or `mark_safe` on text a user wrote.
- Every POST form has `{% csrf_token %}`.
- Use template inheritance (`{% extends %}` / `{% block %}`) and `{% load static %}` with `{% static %}` for files.

## Settings and secrets

- Read `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS` and database credentials from environment variables; never commit real secrets. `DEBUG = False` outside local work.
- Keep a `.gitignore` with the database file, `venv/`, `__pycache__/`, `.env`.
- Uploads: validate type and size, store under `MEDIA_ROOT`, never serve user files as HTML.

## Tests

- Use `django.test.TestCase` and the test client (`self.client.get/post`). One test per behaviour: status code, redirect target, what changed in the database.
- Create test data with small helper functions or fixtures, not by editing the development database.
- Run the app's tests after a model or view change, before saying it is done.

## Admin

Register models with `@admin.register(Model)`, and set `list_display`, `search_fields`, `list_filter` for the ones people will manage.
