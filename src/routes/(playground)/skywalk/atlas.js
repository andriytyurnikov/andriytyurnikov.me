// Cloud genera and species; names follow the WMO International Cloud Atlas.
// The atlas is the content the zoom UI moves through: genus, species, field note, each a route.

/**
 * @typedef {{ name: string, note: string }} Species
 * @typedef {{ name: string, abbr: string, band: string, made: string, rain: string, look: string, story: string, species: Species[] }} Genus
 */

/**
 * The URL segment for a genus, e.g. 'altocumulus'. Species names are already lowercase.
 * @param {Genus} genus
 */
export const slugOf = (genus) => genus.name.toLowerCase();

/** @param {string} slug */
export const findGenus = (slug) => ATLAS.find((g) => slugOf(g) === slug);

/** @type {Genus[]} */
export const ATLAS = [
	{
		name: 'Cumulus',
		abbr: 'Cu',
		band: 'Low, base below 2 km',
		made: 'Water droplets',
		rain: 'Usually none; congestus can give showers',
		look: 'Detached heaps with sharp outlines and flat, darker bases',
		story:
			'Cumulus forms when sun-warmed air rises in thermals and its water vapour condenses at a common level, which is why the bases are flat.',
		species: [
			{
				name: 'humilis',
				note: 'Small and flattened, with little vertical growth. A fair-weather cloud.'
			},
			{ name: 'mediocris', note: 'Moderate vertical growth; the tops show small bulges.' },
			{
				name: 'congestus',
				note: 'Strong vertical growth with cauliflower-like tops. Can bring showers.'
			},
			{ name: 'fractus', note: 'Ragged shreds whose outlines change continuously.' }
		]
	},
	{
		name: 'Stratocumulus',
		abbr: 'Sc',
		band: 'Low, base below 2 km',
		made: 'Water droplets',
		rain: 'At most light drizzle, rain or snow',
		look: 'Grey or whitish patches, sheets or layers of rounded masses or rolls',
		story:
			'Stratocumulus is the most common cloud on Earth and often spreads in wide layers over the oceans.',
		species: [
			{ name: 'stratiformis', note: 'An extensive sheet or layer of joined or separate elements.' },
			{
				name: 'lenticularis',
				note: 'Lens or almond shapes with smooth outlines, often near hills.'
			},
			{ name: 'castellanus', note: 'Small turrets rising from a common base.' },
			{ name: 'floccus', note: 'Small tufts with ragged lower parts.' }
		]
	},
	{
		name: 'Altocumulus',
		abbr: 'Ac',
		band: 'Middle, 2–7 km',
		made: 'Mostly water droplets',
		rain: 'Rarely; sometimes virga that evaporates on the way down',
		look: 'White or grey patches or layers of rounded masses or rolls',
		story:
			'Altocumulus sits in the middle levels and often shows a regular pattern of rolls or rounded masses across the sky.',
		species: [
			{ name: 'stratiformis', note: 'A sheet of elements that can cover the whole sky.' },
			{ name: 'lenticularis', note: 'Lens-shaped clouds that form in waves over mountains.' },
			{
				name: 'castellanus',
				note: 'Turrets rising from a common base; a hint of afternoon storms.'
			},
			{ name: 'floccus', note: 'Small cumulus-like tufts with ragged bases.' }
		]
	},
	{
		name: 'Cirrus',
		abbr: 'Ci',
		band: 'High, 5–13 km',
		made: 'Ice crystals',
		rain: 'None reaches the ground',
		look: 'Detached white filaments, patches or bands with a fibrous, silky sheen',
		story:
			'Cirrus forms so high that its particles are ice, and the strong winds up there draw them into long streaks.',
		species: [
			{ name: 'fibratus', note: 'Straight or gently curved filaments without hooks or tufts.' },
			{ name: 'uncinus', note: 'Filaments ending in hooks or tufts, like commas.' },
			{ name: 'spissatus', note: 'Dense patches that can look grey against the sun.' },
			{ name: 'castellanus', note: 'Tufts rising in small turrets from a common base.' },
			{ name: 'floccus', note: 'Small rounded tufts, often with trailing fibres.' }
		]
	},
	{
		name: 'Stratus',
		abbr: 'St',
		band: 'Low, often near the ground',
		made: 'Water droplets',
		rain: 'Drizzle or fine snow',
		look: 'A grey layer with a fairly uniform base',
		story:
			'Stratus forms when a layer of moist air is cooled to saturation close to the ground. Where it touches the ground, it is called fog.',
		species: [
			{ name: 'nebulosus', note: 'A featureless grey veil; hilltops vanish into it.' },
			{ name: 'fractus', note: 'Ragged shreds, often beneath rain clouds.' }
		]
	},
	{
		name: 'Cumulonimbus',
		abbr: 'Cb',
		band: 'Base below 2 km, top often 10–16 km',
		made: 'Water droplets and ice crystals',
		rain: 'Heavy showers, hail, lightning and thunder',
		look: 'A heavy, dense tower, often spreading into an anvil',
		story:
			'Cumulonimbus grows out of cumulus when rising air carries it up to the top of the troposphere, where it spreads sideways into an anvil.',
		species: [
			{
				name: 'calvus',
				note: 'Rounded upper parts losing their sharp outlines; no fibrous ice top yet.'
			},
			{ name: 'capillatus', note: 'A fibrous ice top, often spread out as an anvil.' }
		]
	}
];
