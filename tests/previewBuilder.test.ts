import { describe, expect, it } from 'vitest';
import { PREVIEW_CSP, buildPreviewDocument } from '../src/utils/previewBuilder';

describe('buildPreviewDocument', () => {
  it('injects strict CSP and inlines CSS and JS', () => {
    const doc = buildPreviewDocument(
      '<!DOCTYPE html><html><head><link rel="stylesheet" href="styles.css"></head><body><h1>Hi</h1><script src="script.js"></script></body></html>',
      'h1 { color: indigo; }',
      'console.log("hello");',
      'chan-1'
    );

    expect(doc).toContain(`content="${PREVIEW_CSP}"`);
    expect(doc).toContain('<style>\nh1 { color: indigo; }\n</style>');
    expect(doc).toContain('<script>\nconsole.log("hello");\n</script>');
    expect(doc).not.toContain('href="styles.css"');
    expect(doc).not.toContain('src="script.js"');
  });

  it('escapes closing script tags in generated JavaScript', () => {
    const doc = buildPreviewDocument(
      '<!DOCTYPE html><html><head></head><body></body></html>',
      'body {}',
      'const x = "</script><script>alert(1)";'
    );

    expect(doc).toContain('<\\/script>');
  });
});