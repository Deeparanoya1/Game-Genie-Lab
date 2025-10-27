
export const cleanGeneratedCode = (rawCode: string): string => {
  // Find the start of the HTML document
  const htmlStartIndex = rawCode.indexOf('<!DOCTYPE html>');

  if (htmlStartIndex === -1) {
    // If no doctype, it might be a fragment. Clean markdown fences just in case.
    return rawCode.replace(/^```(html)?\s*|```\s*$/g, '').trim();
  }

  // Extract from <!DOCTYPE html> to the end of the string
  let cleanedCode = rawCode.substring(htmlStartIndex);

  // Clean up potential markdown fences at the end of the string
  cleanedCode = cleanedCode.replace(/```\s*$/, '').trim();

  return cleanedCode;
};
