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

Describe settings in a definition list.
The term is the REST property name and the SMS attribute name, in this order, separated by a slash.
When they are the same (no `resourceName` in the SMS schema), give the name only once.
The description starts with the setting's label and its default value, if it has one:

```
`primaryRadiusServers` / `iplanet-am-auth-radius-server1`::
*Primary Radius Servers* (default: `127.0.0.1`)
+
The RADIUS servers used for authentication, in order of preference.
```
