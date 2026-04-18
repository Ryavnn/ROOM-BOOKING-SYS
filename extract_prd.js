const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

async function extractDocxText(filePath) {
  const absolutePath = path.resolve(filePath);
  const zipPath = absolutePath + '.zip';
  const tmpDir = path.join(process.cwd(), 'tmp_docx_extract');
  
  if (fs.existsSync(tmpDir)) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  fs.mkdirSync(tmpDir);

  try {
    // Copy to .zip
    fs.copyFileSync(absolutePath, zipPath);
    
    // Unzip using powershell
    execSync(`powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${tmpDir}' -Force"`);
    
    const docXmlPath = path.join(tmpDir, 'word', 'document.xml');
    if (fs.existsSync(docXmlPath)) {
      const content = fs.readFileSync(docXmlPath, 'utf8');
      // A more robust regex for document.xml
      const text = content
        .replace(/<\/w:p>/g, '\n') // Paragraph breaks
        .replace(/<[^>]+>/g, '')  // Strip other tags
        .replace(/\s+/g, ' ')
        .trim();
      console.log('--- PRD CONTENT START ---');
      console.log(text);
      console.log('--- PRD CONTENT END ---');
    } else {
      console.error('Could not find word/document.xml');
    }
  } catch (err) {
    console.error('Extraction failed:', err.message);
  } finally {
    if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
    // fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

const target = process.argv[2] || 'RBS_PRD_v1.0.docx';
extractDocxText(target);
