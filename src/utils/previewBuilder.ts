export const PREVIEW_CSP =
  "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; form-action 'none';";

export const PREVIEW_MESSAGE_SOURCE = 'pixelforge-preview';

function buildErrorBridgeScript(channelId: string): string {
  const safeChannelId = JSON.stringify(channelId);
  return `<script>
(function () {
  var CHANNEL = ${safeChannelId};
  function send(level, args) {
    try {
      var message = Array.prototype.slice.call(args).map(function (item) {
        if (item instanceof Error) return item.stack || item.message;
        if (typeof item === 'object' && item !== null) {
          try { return JSON.stringify(item); } catch (_) { return String(item); }
        }
        return String(item);
      }).join(' ');
      window.parent.postMessage({
        source: '${PREVIEW_MESSAGE_SOURCE}',
        channelId: CHANNEL,
        level: level,
        message: message
      }, '*');
    } catch (_) {}
  }

  ['log', 'warn', 'error'].forEach(function (level) {
    var original = console[level];
    console[level] = function () {
      send(level, arguments);
      if (original) original.apply(console, arguments);
    };
  });

  window.addEventListener('error', function (event) {
    var loc = event.lineno ? ' (line ' + event.lineno + ')' : '';
    send('error', [(event.message || 'Runtime error') + loc]);
  });

  window.addEventListener('unhandledrejection', function (event) {
    send('error', ['Unhandled promise rejection:', event.reason]);
  });
})();
</script>`;
}

export function buildPreviewDocument(
  htmlContent: string,
  cssContent: string,
  jsContent: string,
  channelId = 'default'
): string {
  let html =
    htmlContent || '<!DOCTYPE html><html><head></head><body></body></html>';

  const cspMeta = `<meta http-equiv="Content-Security-Policy" content="${PREVIEW_CSP}" />`;
  const bridgeScript = buildErrorBridgeScript(channelId);

  // Inject strict CSP and error bridge at the top of <head>
  if (/<head[^>]*>/i.test(html)) {
    html = html.replace(/<head[^>]*>/i, (match) => `${match}\n${cspMeta}\n${bridgeScript}`);
  } else if (/<html[^>]*>/i.test(html)) {
    html = html.replace(
      /<html[^>]*>/i,
      (match) => `${match}\n<head>\n${cspMeta}\n${bridgeScript}\n</head>`
    );
  } else {
    html = `<head>\n${cspMeta}\n${bridgeScript}\n</head>\n${html}`;
  }

  // Replace external styles.css reference with inline style block
  const styleLinkRegex = /<link[^>]*href=["'](?:\.\/)?styles\.css["'][^>]*>/i;
  const styleTag = `<style>\n${cssContent}\n</style>`;

  if (styleLinkRegex.test(html)) {
    html = html.replace(styleLinkRegex, styleTag);
  } else if (/<\/head>/i.test(html)) {
    html = html.replace(/<\/head>/i, `${styleTag}\n</head>`);
  } else {
    html = `${styleTag}\n${html}`;
  }

  // Replace external script.js reference with inline script block
  const scriptTagRegex =
    /<script[^>]*src=["'](?:\.\/)?script\.js["'][^>]*>\s*<\/script>/i;
  const safeJs = jsContent.replace(/<\/script>/gi, '<\\/script>');
  const inlineScript = `<script>\n${safeJs}\n</script>`;

  if (scriptTagRegex.test(html)) {
    html = html.replace(scriptTagRegex, inlineScript);
  } else if (/<\/body>/i.test(html)) {
    html = html.replace(/<\/body>/i, `${inlineScript}\n</body>`);
  } else {
    html = `${html}\n${inlineScript}`;
  }

  return html;
}