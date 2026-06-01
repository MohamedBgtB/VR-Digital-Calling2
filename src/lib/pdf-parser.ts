/**
 * pdf-parser.ts
 * Extract plain text from uploaded PDF files using pdf-parse.
 */

export async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  try {
    // Dynamically import pdf-parse (avoids issues with Next.js edge runtime)
    const pdfParse = (await import('pdf-parse')).default
    const data = await pdfParse(buffer)
    return data.text.trim()
  } catch (err) {
    console.error('[PDF Parse Error]', err)
    throw new Error('Could not parse PDF. Make sure it contains selectable text (not a scanned image).')
  }
}
