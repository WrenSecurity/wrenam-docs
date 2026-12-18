'use strict'

// Renders the settings of a service from a YAML data file:
//
//   settings::example$authentication/modules/radius.yml[]
//
// The data file is a list of settings with the keys rest, sms, label, default and description.
// rest and sms default to each other; default is optional and can be a list; description is AsciiDoc.

const yaml = require('js-yaml')
const logger = require('@asciidoctor/core')().LoggerManager.getLogger()

module.exports.register = function (registry, context = {}) {
  registry.blockMacro('settings', function () {
    const self = this
    self.process((parent, target) => {
      const settings = load(target, context, parent)
      if (settings) self.parseContent(parent, settings.map(render).join('\n\n'))
    })
  })
}

function load (target, { contentCatalog, file }, parent) {
  const warn = (message) => logger.warn(`settings::${target}[]: ${message} (in ${file ? file.src.path : 'unknown file'})`)
  const resource = contentCatalog && contentCatalog.resolveResource(target, file.src, 'example', ['example'])
  if (!resource) return warn('data file not found')
  let settings
  try {
    settings = yaml.load(resource.contents.toString())
  } catch (err) {
    return warn(err.message)
  }
  if (!Array.isArray(settings)) return warn('data file must contain a list of settings')
  const invalid = settings.find((it) => !(it && (it.rest || it.sms) && it.label && it.description))
  if (invalid) return warn(`setting requires rest or sms, label and description: ${JSON.stringify(invalid)}`)
  return settings
}

function render ({ rest, sms, label, default: defaultValue, description }) {
  const names = [...new Set([rest || sms, sms || rest])].map(code)
  const defaults = defaultValue === undefined || defaultValue === null ? [] : [].concat(defaultValue)
  const head = `*${label}*` + (defaults.length ? ` (default: ${defaults.map(code).join(', ')})` : '')
  return `${names.join(' / ')}::\n${head}\n+\n${String(description).trim()}`
}

function code (value) {
  return `\`+${value}+\``
}
