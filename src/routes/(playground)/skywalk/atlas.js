// Cloud étages, genera and species; names follow the WMO International Cloud Atlas.
// The atlas is the content the zoom UI moves through: étage, genus, species, field note, each a route.

/**
 * What an entry below a genus is. Most genera divide into species; altostratus has only varieties,
 * and nimbostratus neither, only supplementary features and accessory clouds.
 * @typedef {'species' | 'variety' | 'feature' | 'accessory cloud'} Kind
 * @typedef {{ name: string, note: string, kind?: Kind }} Species kind is 'species' when left out
 * @typedef {{ name: string, abbr: string, etage: string, band: string, made: string, rain: string, look: string, story: string, species: Species[] }} Genus
 * @typedef {{ slug: string, name: string, range: string, story: string }} Etage
 */

/**
 * The WMO's étages: the heights cloud bases are found at in the temperate regions. A genus belongs
 * to the étage its base is usually in, however high it grows.
 * @type {Etage[]}
 */
export const ETAGES = [
	{
		slug: 'high',
		name: 'High clouds',
		range: '5–13 km',
		story:
			'High clouds form so far up that they are made of ice; thin and white, they are often the first sign of a change in the weather.'
	},
	{
		slug: 'middle',
		name: 'Middle clouds',
		range: '2–7 km',
		story:
			'Middle clouds hold droplets, ice or both; altostratus and nimbostratus spread far enough to bring a day of grey sky and steady rain.'
	},
	{
		slug: 'low',
		name: 'Low clouds',
		range: 'base below 2 km',
		story:
			'Low clouds have their bases near the ground; cumulus and cumulonimbus grow from there to the middle and high levels.'
	}
];

/** @param {string} slug */
export const findEtage = (slug) => ETAGES.find((e) => e.slug === slug);

/** @param {string} slug an étage's */
export const generaOf = (slug) => ATLAS.filter((g) => g.etage === slug);

/** @param {Species} s */
export const kindOf = (s) => s.kind ?? 'species';

/**
 * The URL segment for a genus, e.g. 'altocumulus'. Species names are already lowercase.
 * @param {Genus} genus
 */
export const slugOf = (genus) => genus.name.toLowerCase();

/** @param {string} slug */
export const findGenus = (slug) => ATLAS.find((g) => slugOf(g) === slug);

/**
 * The path of a genus, or of an entry below it, or of that entry's field note, for resolve().
 * @param {Genus} genus
 * @param {string} [species]
 * @param {boolean} [note]
 */
export const pathOf = (genus, species, note) =>
	`skywalk/${genus.etage}/${slugOf(genus)}` +
	(species ? `/${species}` : '') +
	(species && note ? '/note' : '');

/** @type {Genus[]} */
export const ATLAS = [
	{
		name: 'Cumulus',
		abbr: 'Cu',
		etage: 'low',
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
		etage: 'low',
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
		etage: 'middle',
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
		etage: 'high',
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
		etage: 'low',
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
		etage: 'low',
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
	},
	{
		name: 'Cirrocumulus',
		abbr: 'Cc',
		etage: 'high',
		band: 'High, 5–13 km',
		made: 'Ice crystals; sometimes supercooled droplets',
		rain: 'None reaches the ground',
		look: 'Thin white patches, sheets or layers of very small grains or ripples, without shading',
		story:
			'Cirrocumulus forms when a thin layer of high, cold air is stirred into small cells; it rarely lasts long, and soon turns into cirrus or cirrostratus.',
		species: [
			{ name: 'stratiformis', note: 'A thin sheet of tiny grains, sometimes with gaps.' },
			{ name: 'lenticularis', note: 'Smooth lens shapes high above mountain waves.' },
			{ name: 'castellanus', note: 'Tiny turrets rising from a common base.' },
			{ name: 'floccus', note: 'Very small tufts with ragged lower parts.' }
		]
	},
	{
		name: 'Cirrostratus',
		abbr: 'Cs',
		etage: 'high',
		band: 'High, 5–13 km',
		made: 'Ice crystals',
		rain: 'None reaches the ground',
		look: 'A transparent, whitish veil, fibrous or smooth, that often draws a halo around the sun or moon',
		story:
			'Cirrostratus forms when a wide layer of high air is slowly lifted, often ahead of a warm front; its ice crystals bend sunlight into the 22° halo.',
		species: [
			{ name: 'fibratus', note: 'A fibrous veil with fine striations.' },
			{ name: 'nebulosus', note: 'A smooth, featureless veil; often only its halo gives it away.' }
		]
	},
	{
		name: 'Altostratus',
		abbr: 'As',
		etage: 'middle',
		band: 'Middle, 2–7 km',
		made: 'Water droplets and ice crystals',
		rain: 'Light, continuous rain or snow',
		look: 'A greyish or bluish sheet, striated, fibrous or uniform; the sun shows through it as through ground glass',
		story:
			'Altostratus spreads as a warm front draws near, often thickening from cirrostratus above. It has no species, only varieties.',
		species: [
			{
				name: 'translucidus',
				kind: 'variety',
				note: 'Thin enough to show where the sun or moon is.'
			},
			{ name: 'opacus', kind: 'variety', note: 'Dense enough to hide the sun or moon completely.' },
			{
				name: 'duplicatus',
				kind: 'variety',
				note: 'Two or more layers at slightly different heights.'
			},
			{ name: 'undulatus', kind: 'variety', note: 'Waves running through the layer.' },
			{ name: 'radiatus', kind: 'variety', note: 'Bands that seem to converge toward the horizon.' }
		]
	},
	{
		name: 'Nimbostratus',
		abbr: 'Ns',
		etage: 'middle',
		band: 'Middle, often spreading above and below',
		made: 'Water droplets, raindrops, snowflakes and ice crystals',
		rain: 'Continuous rain or snow, often for hours',
		look: 'A grey, often dark layer, thick enough to blot out the sun, blurred by falling rain or snow',
		story:
			'Nimbostratus is the cloud of steady, long-lasting rain or snow. It has no species or varieties, only the features it brings.',
		species: [
			{ name: 'praecipitatio', kind: 'feature', note: 'Rain or snow that reaches the ground.' },
			{
				name: 'virga',
				kind: 'feature',
				note: 'Trails of rain or snow that evaporate before reaching the ground.'
			},
			{
				name: 'pannus',
				kind: 'accessory cloud',
				note: 'Ragged shreds of low cloud drifting beneath the layer.'
			}
		]
	}
];
