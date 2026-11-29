export function buildPreviewDocument(
  htmlContent: string,
  cssContent: string,
  jsContent: string
): string {
  let html = htmlContent || '<!DOCTYPE html><html><head></head><body></body></html>';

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