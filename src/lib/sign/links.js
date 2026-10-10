/*
 * Internal and external links, one rule for the whole sign (DESIGN.md, the Leaving Rule).
 *
 * A link that leaves the site (another site, mail, Telegram) carries the up-right arrow ↗;
 * a row that stays on the site ends in →, and an inline link that stays carries no arrow.
 * Web pages elsewhere open in a new tab and say so to screen readers; mail and app links
 * open where they belong.
 */
import { OUT_ROW_ARROW, ROW_ARROW } from './arrows.js';

/** A link leaves the site when its href carries a scheme (https:, mailto:) or starts with //. */
export const leavesSite = (/** @type {string} */ href) => /^([a-z][a-z\d+.-]*:|\/\/)/i.test(href);

/** Web pages elsewhere open in a new tab. */
export const opensTab = (/** @type {string} */ href) => /^(https?:)?\/\//i.test(href);

/** The row arrow for a link: → stays on the site, ↗ leaves it. */
export const rowArrow = (/** @type {string} */ href) =>
	leavesSite(href) ? OUT_ROW_ARROW : ROW_ARROW;

/**
 * Attributes for a link: a new tab with noopener for web pages elsewhere, added to any rel
 * the link already carries (such as "me").
 * @param {string} href
 * @param {string} [rel]
 */
export const linkAttrs = (href, rel) =>
	opensTab(href) ? { target: '_blank', rel: [rel, 'noopener'].filter(Boolean).join(' ') } : { rel };
