import {registerHooks} from 'node:module';
import {mkdir, readFile, writeFile} from 'node:fs/promises';

registerHooks({
    load(url, context, next) {
        // The generated Astryx entry imports browser stylesheets.
        // Generate the extended theme CSS separately for the static site.
        if (url.endsWith('.css')) return {format: 'module', source: '', shortCircuit: true};
        return next(url, context);
    },
});

const {createElement} = await import('react');
const {renderToStaticMarkup} = await import('react-dom/server');
const {Theme, defineTheme} = await import('@astryxdesign/core/theme');
const {themes, defaultThemeSlug} = await import('./astryx-themes.js');

const theme = defineTheme({
    name: 'crown-room',
    extends: themes[defaultThemeSlug],
    tokens: {
        '--color-accent': ['#8a4a2c', '#f7bd98'],
        '--duration-fast': '240ms',
    },
});
const usedTokens = ['--color-accent', '--duration-fast'];
const themeTokens = usedTokens.map(name => '    ' + name + ': ' + theme.tokens[name] + ';').join('\n');
const marker = 'CROWN_ROOM_CONTENT';
const themeShell = renderToStaticMarkup(createElement(Theme, {theme}, marker));
const read = path => readFile(new URL(path, import.meta.url), 'utf8');
const write = (path, content) => writeFile(new URL('../' + path, import.meta.url), content);
const local = JSON.parse(await read('site.json'));
const html = await read('page.html');
const redirect = await read('redirect.html');
const header = await read('header.html');
const footer = await read('footer.html');
const css = await read('crown-room.css');
const js = await read('menu.js');

function fill(template, values) {
    return template.replace(/\{\{(\w+)\}\}/g, (_, name) => {
        if (typeof values[name] !== 'string') throw new Error('Missing field ' + name);
        return values[name];
    });
}

await Promise.all([
    mkdir(new URL('../privacy-policy/', import.meta.url), {recursive: true}),
    mkdir(new URL('../v2/privacy-policy/', import.meta.url), {recursive: true}),
]);
for (const isPolicy of [false, true]) {
    const key = isPolicy ? 'policy' : 'home';
    const pagePath = isPolicy ? 'privacy-policy/' : '';
    const base = isPolicy ? '../' : './';
    const fields = {
        ...local,
        ...local[key],
        policy: isPolicy ? ' aria-current="page"' : '',
        canonical: local.domain + '/' + pagePath,
        root: base,
        assets: base + 'assets/',
        layout: isPolicy ? 'policy-page' : 'home-page',
    };
    const content = fill(header + await read(key + '.html') + footer, fields);
    const body = themeShell.replace(marker, () => content);
    fields.destination = isPolicy ? '../../privacy-policy/' : '../';

    await Promise.all([
        write(pagePath + 'index.html', fill(html, {...fields, body})),
        write('v2/' + pagePath + 'index.html', fill(redirect, fields)),
    ]);
}
await Promise.all([
    write('assets/css/crown-room.css', css.replace('{{themeTokens}}', themeTokens)),
    write('assets/js/crown-room.js', js),
]);
