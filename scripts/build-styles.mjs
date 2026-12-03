import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { team581Palette } from '@team581/astryx-theme/colors';

// Map Starlight's ramps to Astryx roles, with [light, dark] pairs where the roles differ.
const colors = {
	'accent-low': 'accent-muted',
	accent: 'accent',
	'accent-high': 'text-accent',
	'text-invert': 'on-accent',
	white: 'text-primary',
	'gray-1': ['on-light', 'text-primary'],
	'gray-2': 'text-secondary',
	'gray-3': 'icon-secondary',
	'gray-4': ['text-disabled', 'border-emphasized'],
	'gray-5': ['border-emphasized', 'background-popover'],
	'gray-6': ['background-muted', 'background-surface'],
	'gray-7': ['background-body', 'background-card'],
	// Light docs read on a white surface; dark docs use Astryx's darker page background.
	black: ['background-surface', 'background-body'],
};

const styles = await readFile(path.join(import.meta.dirname, '..', 'src', 'styles.css'), 'utf8');
const selectors = [':root', ":root[data-theme='light']"];
const palette = selectors.map((selector, index) => {
	// Starlight defaults to dark; Astryx's pairs are light-first.
	const mode = 1 - index;
	const declarations = Object.entries(colors).map(([starlight, astryx]) => {
		const token = `--color-${Array.isArray(astryx) ? astryx[mode] : astryx}`;
		const value = team581Palette.tokens[token]?.[mode];
		if (!value) throw new Error(`Missing Astryx palette token: ${token}`);
		return `\t--sl-color-${starlight}: ${value};`;
	});
	return `${selector} {\n${declarations.join('\n')}\n}`;
});

await writeFile(path.join(import.meta.dirname, '..', 'dist', 'styles.css'), `${styles}\n${palette.join('\n\n')}\n`);
