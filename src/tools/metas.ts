import type { ToolMeta } from "./types";
import { meta as base64Meta } from "./base64/meta";
import { meta as urlMeta } from "./url/meta";
import { meta as htmlEntitiesMeta } from "./html-entities/meta";
import { meta as jwtMeta } from "./jwt/meta";
import { meta as uuidMeta } from "./uuid/meta";
import { meta as passwordMeta } from "./password/meta";
import { meta as hashMeta } from "./hash/meta";
import { meta as hmacMeta } from "./hmac/meta";
import { meta as loremMeta } from "./lorem/meta";
import { meta as jsonMeta } from "./json/meta";
import { meta as jsonYamlMeta } from "./json-yaml/meta";
import { meta as timestampMeta } from "./timestamp/meta";
import { meta as colorMeta } from "./color/meta";
import { meta as diffMeta } from "./diff/meta";
import { meta as regexMeta } from "./regex/meta";
import { meta as caseMeta } from "./case/meta";
import { meta as cidrMeta } from "./cidr/meta";
import { meta as chmodMeta } from "./chmod/meta";
import { meta as numbaseMeta } from "./numbase/meta";
import { meta as urlParserMeta } from "./url-parser/meta";
import { meta as slugifyMeta } from "./slugify/meta";
import { meta as textLinesMeta } from "./text-lines/meta";
import { meta as qrCodeMeta } from "./qr-code/meta";
import { meta as markdownHtmlMeta } from "./markdown-html/meta";
import { meta as cssMinifierMeta } from "./css-minifier/meta";
import { meta as xmlFormatterMeta } from "./xml-formatter/meta";
import { meta as unitConverterMeta } from "./unit-converter/meta";
import { meta as cronParserMeta } from "./cron-parser/meta";
import { meta as envParserMeta } from "./env-parser/meta";
import { meta as sqlFormatterMeta } from "./sql-formatter/meta";
import { meta as yamlFormatterMeta } from "./yaml-formatter/meta";
import { meta as htmlFormatterMeta } from "./html-formatter/meta";
import { meta as csvJsonMeta } from "./csv-json/meta";
import { meta as jsonPathMeta } from "./json-path/meta";
import { meta as imageBase64Meta } from "./image-base64/meta";
import { meta as userAgentMeta } from "./user-agent/meta";
import { meta as mimeTypeMeta } from "./mime-type/meta";
import { meta as nanoidMeta } from "./nanoid/meta";
import { meta as textStatsMeta } from "./text-stats/meta";
import { meta as apiRequestMeta } from "./api-request/meta";
import { meta as logFormatterMeta } from "./log-formatter/meta";
import { meta as jsonToTypesMeta } from "./json-to-types/meta";
import { meta as curlToCodeMeta } from "./curl-to-code/meta";
import { meta as stringEscapeMeta } from "./string-escape/meta";
import { meta as jwtSignerMeta } from "./jwt-signer/meta";
import { meta as mockDataMeta } from "./mock-data/meta";
import { meta as cssUnitsMeta } from "./css-units/meta";
import { meta as baseEncodingsMeta } from "./base-encodings/meta";
import { meta as keypairGeneratorMeta } from "./keypair-generator/meta";
import { meta as regexExplainerMeta } from "./regex-explainer/meta";
import { meta as gitignoreGeneratorMeta } from "./gitignore-generator/meta";
import { meta as composeValidatorMeta } from "./compose-validator/meta";

export const toolMetas: ToolMeta[] = [
  base64Meta,
  urlMeta,
  urlParserMeta,
  htmlEntitiesMeta,
  numbaseMeta,
  jwtMeta,
  uuidMeta,
  passwordMeta,
  hashMeta,
  hmacMeta,
  loremMeta,
  jsonMeta,
  jsonYamlMeta,
  timestampMeta,
  colorMeta,
  diffMeta,
  regexMeta,
  caseMeta,
  cidrMeta,
  chmodMeta,
  slugifyMeta,
  textLinesMeta,
  qrCodeMeta,
  markdownHtmlMeta,
  cssMinifierMeta,
  xmlFormatterMeta,
  unitConverterMeta,
  cronParserMeta,
  envParserMeta,
  sqlFormatterMeta,
  yamlFormatterMeta,
  htmlFormatterMeta,
  csvJsonMeta,
  jsonPathMeta,
  imageBase64Meta,
  userAgentMeta,
  mimeTypeMeta,
  nanoidMeta,
  textStatsMeta,
  apiRequestMeta,
  logFormatterMeta,
  jsonToTypesMeta,
  curlToCodeMeta,
  stringEscapeMeta,
  jwtSignerMeta,
  mockDataMeta,
  cssUnitsMeta,
  baseEncodingsMeta,
  keypairGeneratorMeta,
  regexExplainerMeta,
  gitignoreGeneratorMeta,
  composeValidatorMeta,
];
