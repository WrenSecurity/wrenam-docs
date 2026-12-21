# Wren:AM Documentation

This repository hosts the documentation source for Wren:AM.
The documentation follows the [Wren Security documentation conventions](https://github.com/WrenSecurity/wrensec-docs/wiki/Documentation-Conventions); this file describes only the conventions specific to this project.

## Building

```sh
npm ci
npm run build
```

The site is generated into `build/site`.

## Structure

Each type of documentation is an Antora module under `modules/`:

* `ROOT` – introduction, getting started and community pages
* `components` – the Reference Guide
* `deployment` – the Deployment Guide

Modules for other types of documentation are added when there is content for them.

### Reference Guide

Pages of the Reference Guide are placed by feature area:

* `authentication/index.adoc` – the authentication service, modules and chains.
* `authentication/modules/<module>.adoc` – one page per authentication module, named after the module.
* `<area>/<feature>.adoc` or `<component>.adoc` – other features and components, e.g. `oauth2/token-introspection.adoc` or `radius-server.adoc`.

Every new page is added to `modules/components/nav.adoc`.

## Conventions

For component and authentication module reference pages, add the following description after the introduction:

```
Service class:: `org.forgerock.openam.foobar.FooBarService`
SMS service:: `FooBarService` (Global, Organization)
SMS schema:: `FooBarService.xml`
REST resource:: `/json/global-config/services/FooBarService`, `/json/realms/\{realm}/realm-config/services/FooBarService`
Debug log:: `amFooBar`
```

Authentication modules use `Module class::` instead of `Service class::`.
Escape placeholders in REST paths (`\{realm}`), otherwise Asciidoctor drops them as missing attributes.

Describe the settings of a service in a YAML data file under `modules/components/examples/settings/`, at the same path as the page, and render them with the `settings` block macro:

```
settings::example$settings/authentication/modules/radius.yml[]
```

The data file is a list of settings:

```yaml
- rest: primaryRadiusServers           # REST property name
  sms: iplanet-am-auth-radius-server1  # SMS attribute name
  label: Primary Radius Servers        # label in the administration console
  default: 127.0.0.1                   # optional; a list for multiple values
  description: |                       # AsciiDoc
    The RADIUS servers used for authentication, in order of preference.
```

Take the names and default values from the SMS schema: `sms` is the attribute's `name`, `rest` its `resourceName`, or the same as `sms` when there is none.
Default values are the values stored in the schema, not their labels in the administration console.
Quote values that YAML would read as another type, such as `'NO'`.

The macro is implemented by the Asciidoctor extension in `extensions/settings-block-macro.js`, which renders each setting as a definition list item as described in the Component Reference conventions.
The data files are validated against `extensions/settings.schema.json` during the build; an invalid file is reported as a warning and its settings are not rendered.
