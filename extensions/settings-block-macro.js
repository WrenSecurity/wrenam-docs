'use strict'

// Renders the settings of a service from a YAML data file:
//
//   settings::example$settings/authentication/modules/radius.yml[]
//
// The data file is a list of settings with the keys rest, sms, label, default and description,
// validated against settings.schema.json.
// rest and sms default to each other; default is optional and can be a list; description is AsciiDoc.

const Ajv = require('ajv')
const yaml = require('js-yaml')
const logger = require('@asciidoctor/core')().LoggerManager.getLogger()
const validate = new Ajv().compile(require('./settings.schema.json'))

module.exports.register = function (registry, context = {}) {
  registry.blockMacro('settings', function () {
    const self = this
    self.process((parent, target) => {
      const settings = load(target, context)
      if (settings) self.parseContent(parent, settings.map(render).join('\n\n'))
    })
  })
}

function load (target, { contentCatalog, file }) {
  const warn = (message) => logger.warn(`settings::${target}[]: ${message} (in ${file ? file.src.path : 'unknown file'})`)
  const resource = contentCatalog && contentCatalog.resolveResource(target, file.src, 'example', ['example'])
  if (!resource) return warn('data file not found')
  let settings
  try {
    settings = yaml.load(resource.contents.toString())
  } catch (err) {
    return warn(err.message)
  }
  if (!validate(settings)) return warn(describe(validate.errors[0], settings))
  return settings
}

function describe ({ instancePath, message, params }, settings) {
  const [index, ...path] = instancePath.split('/').slice(1)
  const setting = settings[index]
  const where = setting ? `setting ${Number(index) + 1}${setting.rest || setting.sms ? ` (${setting.rest || setting.sms})` : ''}` : 'data file'
  const property = path.length ? ` ${path.join('.')}` : ''
  const detail = params.additionalProperty ? ` '${params.additionalProperty}'` : ''
  return `${where}${property} ${message}${detail}`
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
