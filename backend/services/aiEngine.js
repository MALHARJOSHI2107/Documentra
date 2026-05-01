/**
 * DOCUMENTRA AI ENGINE
 * Rule-based classification and metadata extraction
 * Simulates GenAI document processing pipeline
 */

// ─────────────────────────────────────────────
// CLASSIFIER — determines document type
// ─────────────────────────────────────────────

const CLASSIFICATION_RULES = [
  {
    type: 'marksheet',
    keywords: ['semester', 'cgpa', 'sgpa', 'roll no', 'roll number', 'marks', 'subject', 'grade',
                'university', 'examination', 'pass', 'fail', 'result', 'academic', 'gpa', 'credits',
                'total marks', 'obtained', 'percentage', 'b.tech', 'btech', 'engineering'],
    weight: 1.0
  },
  {
    type: 'certificate',
    keywords: ['certificate', 'certify', 'awarded', 'this is to certify', 'completion',
                'achievement', 'excellence', 'participation', 'internship certificate',
                'training certificate', 'hereby', 'conferred'],
    weight: 1.0
  },
  {
    type: 'invoice',
    keywords: ['invoice', 'invoice no', 'invoice number', 'bill to', 'total amount', 'subtotal',
                'tax', 'gst', 'igst', 'cgst', 'sgst', 'payment due', 'vendor', 'supplier',
                'item', 'quantity', 'unit price', 'amount due', 'purchase order'],
    weight: 1.0
  },
  {
    type: 'receipt',
    keywords: ['receipt', 'received', 'payment received', 'cash receipt', 'transaction id',
                'paid', 'amount paid', 'thank you for your payment', 'ref no'],
    weight: 1.0
  },
  {
    type: 'id_card',
    keywords: ['date of birth', 'dob', 'father', 'mother', 'address', 'id no', 'id number',
                'aadhar', 'aadhaar', 'pan', 'voter', 'employee id', 'student id',
                'valid upto', 'valid through', 'gender', 'nationality', 'photograph'],
    weight: 1.0
  },
  {
    type: 'contract',
    keywords: ['agreement', 'contract', 'terms and conditions', 'party', 'parties', 'hereby agree',
                'obligations', 'governing law', 'jurisdiction', 'clause', 'indemnification',
                'confidentiality', 'termination', 'signature', 'witness', 'notary'],
    weight: 1.0
  },
  {
    type: 'application_form',
    keywords: ['application', 'apply', 'applicant', 'form no', 'declaration', 'i hereby',
                'enclosures', 'supporting documents', 'attach', 'submit', 'authorized signatory',
                'scheme', 'beneficiary'],
    weight: 1.0
  }
];

const classifyDocument = (text) => {
  const lowerText = text.toLowerCase();
  const scores = {};

  CLASSIFICATION_RULES.forEach(rule => {
    let matchCount = 0;
    rule.keywords.forEach(keyword => {
      if (lowerText.includes(keyword.toLowerCase())) {
        matchCount++;
      }
    });
    if (matchCount > 0) {
      scores[rule.type] = (matchCount / rule.keywords.length) * rule.weight * 100;
    }
  });

  if (Object.keys(scores).length === 0) {
    return { type: 'unknown', confidence: 10 };
  }

  // Find highest score
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const [bestType, bestScore] = sorted[0];

  // Normalize confidence to 40-98 range (realistic)
  const confidence = Math.min(98, Math.max(40, Math.round(40 + bestScore * 0.6)));

  return { type: bestType, confidence };
};

// ─────────────────────────────────────────────
// METADATA EXTRACTORS
// ─────────────────────────────────────────────

const extractors = {

  marksheet: (text) => {
    const meta = {};
    const t = text;

    // Student name — line after "Name:" or "Student Name:"
    const nameMatch = t.match(/(?:student\s*name|name)\s*[:\-]?\s*([A-Z][a-zA-Z\s\.]{2,40})/i);
    if (nameMatch) meta.studentName = nameMatch[1].trim();

    // Roll number
    const rollMatch = t.match(/(?:roll\s*(?:no|number)|enrollment\s*(?:no|number))\s*[:\-]?\s*([A-Z0-9\/\-]{4,20})/i);
    if (rollMatch) meta.rollNumber = rollMatch[1].trim();

    // Semester
    const semMatch = t.match(/(?:semester|sem)\s*[:\-]?\s*(\d{1,2}(?:st|nd|rd|th)?)/i);
    if (semMatch) meta.semester = semMatch[1].trim();

    // CGPA / SGPA
    const cgpaMatch = t.match(/(?:cgpa|cumulative\s*gpa)\s*[:\-]?\s*(\d{1,2}\.\d{1,2})/i);
    if (cgpaMatch) meta.cgpa = cgpaMatch[1];

    const sgpaMatch = t.match(/(?:sgpa|semester\s*gpa)\s*[:\-]?\s*(\d{1,2}\.\d{1,2})/i);
    if (sgpaMatch) meta.sgpa = sgpaMatch[1];

    // University
    const uniMatch = t.match(/(?:university|institute|college)\s*[:\-]?\s*([A-Z][a-zA-Z\s]{4,60})/i);
    if (uniMatch) meta.institution = uniMatch[1].trim();

    // Year
    const yearMatch = t.match(/(?:academic\s*year|year)\s*[:\-]?\s*(\d{4}(?:\s*[-–]\s*\d{2,4})?)/i);
    if (yearMatch) meta.academicYear = yearMatch[1].trim();

    // Percentage
    const percMatch = t.match(/(?:percentage|total\s*%)\s*[:\-]?\s*(\d{2,3}(?:\.\d{1,2})?)\s*%?/i);
    if (percMatch) meta.percentage = percMatch[1] + '%';

    return meta;
  },

  certificate: (text) => {
    const meta = {};
    const t = text;

    const recipientMatch = t.match(/(?:certify\s+that|awarded\s+to|presented\s+to|this\s+is\s+to\s+certify\s+that)\s+([A-Z][a-zA-Z\s\.]{2,50})/i);
    if (recipientMatch) meta.recipientName = recipientMatch[1].trim();

    const issuerMatch = t.match(/(?:issued\s+by|authorized\s+by|on\s+behalf\s+of)\s+([A-Z][a-zA-Z\s&\.]{3,60})/i);
    if (issuerMatch) meta.issuedBy = issuerMatch[1].trim();

    const dateMatch = t.match(/(?:date|dated|on\s+this\s+day)\s*[:\-]?\s*(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}|\d{1,2}\s+\w+\s+\d{4})/i);
    if (dateMatch) meta.issueDate = dateMatch[1].trim();

    const courseMatch = t.match(/(?:course|program|training|completion\s+of)\s*[:\-]?\s*([A-Z][a-zA-Z\s&\.]{3,60})/i);
    if (courseMatch) meta.courseOrProgram = courseMatch[1].trim();

    return meta;
  },

  invoice: (text) => {
    const meta = {};
    const t = text;

    const invoiceNoMatch = t.match(/(?:invoice\s*(?:no|number|#))\s*[:\-]?\s*([A-Z0-9\/\-]{3,20})/i);
    if (invoiceNoMatch) meta.invoiceNumber = invoiceNoMatch[1].trim();

    const vendorMatch = t.match(/(?:from|vendor|supplier|company)\s*[:\-]?\s*([A-Z][a-zA-Z\s&\.]{3,60})/i);
    if (vendorMatch) meta.vendor = vendorMatch[1].trim();

    const billToMatch = t.match(/(?:bill\s*to|customer|client)\s*[:\-]?\s*([A-Z][a-zA-Z\s&\.]{3,60})/i);
    if (billToMatch) meta.billTo = billToMatch[1].trim();

    const totalMatch = t.match(/(?:total|grand\s*total|amount\s*due|net\s*amount)\s*[:\-]?\s*(?:rs\.?|₹|\$|inr)?\s*(\d[\d,\.]+)/i);
    if (totalMatch) meta.totalAmount = totalMatch[1].replace(/,/g, '');

    const taxMatch = t.match(/(?:gst|tax|igst|cgst|sgst)\s*(?:@\s*\d+%)?\s*[:\-]?\s*(?:rs\.?|₹)?\s*(\d[\d,\.]+)/i);
    if (taxMatch) meta.taxAmount = taxMatch[1].replace(/,/g, '');

    const dateMatch = t.match(/(?:invoice\s*date|date)\s*[:\-]?\s*(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}|\d{1,2}\s+\w+\s+\d{4})/i);
    if (dateMatch) meta.invoiceDate = dateMatch[1].trim();

    return meta;
  },

  receipt: (text) => {
    const meta = {};
    const t = text;

    const txnMatch = t.match(/(?:transaction\s*(?:id|no)|ref\s*(?:no|number)|receipt\s*(?:no|number))\s*[:\-]?\s*([A-Z0-9\/\-]{4,25})/i);
    if (txnMatch) meta.transactionId = txnMatch[1].trim();

    const amtMatch = t.match(/(?:amount\s*paid|total\s*paid|received|amount)\s*[:\-]?\s*(?:rs\.?|₹|\$)?\s*(\d[\d,\.]+)/i);
    if (amtMatch) meta.amountPaid = amtMatch[1].replace(/,/g, '');

    const dateMatch = t.match(/(?:date|payment\s*date)\s*[:\-]?\s*(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4})/i);
    if (dateMatch) meta.paymentDate = dateMatch[1].trim();

    const modeMatch = t.match(/(?:mode\s*of\s*payment|payment\s*method|paid\s*via)\s*[:\-]?\s*(cash|upi|card|cheque|neft|imps|online)/i);
    if (modeMatch) meta.paymentMode = modeMatch[1].toUpperCase();

    return meta;
  },

  id_card: (text) => {
    const meta = {};
    const t = text;

    const nameMatch = t.match(/(?:name)\s*[:\-]?\s*([A-Z][a-zA-Z\s\.]{2,40})/i);
    if (nameMatch) meta.holderName = nameMatch[1].trim();

    const dobMatch = t.match(/(?:dob|date\s*of\s*birth|born)\s*[:\-]?\s*(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4})/i);
    if (dobMatch) meta.dateOfBirth = dobMatch[1].trim();

    const idMatch = t.match(/(?:id\s*(?:no|number)|employee\s*id|student\s*id|aadhaar|aadhar)\s*[:\-]?\s*([0-9\s]{8,20})/i);
    if (idMatch) meta.idNumber = idMatch[1].trim();

    const genderMatch = t.match(/(?:gender|sex)\s*[:\-]?\s*(male|female|m|f)/i);
    if (genderMatch) meta.gender = genderMatch[1].charAt(0).toUpperCase() === 'M' ? 'Male' : 'Female';

    const validMatch = t.match(/(?:valid\s*(?:upto|till|through|until))\s*[:\-]?\s*(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}|\d{4})/i);
    if (validMatch) meta.validUpto = validMatch[1].trim();

    return meta;
  },

  contract: (text) => {
    const meta = {};
    const t = text;

    const partiesMatch = t.match(/(?:between|party\s*a|first\s*party)\s*[:\-]?\s*([A-Z][a-zA-Z\s&\.]{3,60})/i);
    if (partiesMatch) meta.partyA = partiesMatch[1].trim();

    const party2Match = t.match(/(?:and|party\s*b|second\s*party)\s*[:\-]?\s*([A-Z][a-zA-Z\s&\.]{3,60})/i);
    if (party2Match) meta.partyB = party2Match[1].trim();

    const dateMatch = t.match(/(?:date\s*of\s*agreement|effective\s*date|dated)\s*[:\-]?\s*(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}|\d{1,2}\s+\w+\s+\d{4})/i);
    if (dateMatch) meta.effectiveDate = dateMatch[1].trim();

    const durationMatch = t.match(/(?:duration|term|period)\s*(?:of)?\s*[:\-]?\s*(\d+\s*(?:months?|years?|days?))/i);
    if (durationMatch) meta.duration = durationMatch[1].trim();

    return meta;
  },

  application_form: (text) => {
    const meta = {};
    const t = text;

    const applicantMatch = t.match(/(?:applicant(?:'s)?\s*name|name\s*of\s*applicant)\s*[:\-]?\s*([A-Z][a-zA-Z\s\.]{2,40})/i);
    if (applicantMatch) meta.applicantName = applicantMatch[1].trim();

    const formMatch = t.match(/(?:form\s*(?:no|number))\s*[:\-]?\s*([A-Z0-9\/\-]{2,15})/i);
    if (formMatch) meta.formNumber = formMatch[1].trim();

    const dateMatch = t.match(/(?:date)\s*[:\-]?\s*(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4})/i);
    if (dateMatch) meta.submissionDate = dateMatch[1].trim();

    return meta;
  },

  unknown: (text) => {
    // Best-effort extraction for unknown types
    const meta = {};
    const t = text;
    const dateMatch = t.match(/(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4})/);
    if (dateMatch) meta.detectedDate = dateMatch[1];
    const wordCount = t.split(/\s+/).filter(w => w.length > 2).length;
    meta.wordCount = wordCount;
    return meta;
  }
};

// ─────────────────────────────────────────────
// AUTO-TAGGER
// ─────────────────────────────────────────────

const TAG_RULES = {
  'scanned': ['scan', 'photocopy', 'image'],
  'urgent': ['urgent', 'asap', 'immediately', 'priority'],
  'verified': ['verified', 'authentic', 'original', 'certified true copy'],
  'financial': ['amount', 'payment', 'invoice', 'receipt', 'tax', 'gst', 'total'],
  'educational': ['university', 'college', 'semester', 'cgpa', 'marks', 'grade'],
  'government': ['government', 'ministry', 'department', 'official', 'aadhaar', 'pan', 'voter'],
  'legal': ['agreement', 'contract', 'clause', 'jurisdiction', 'party'],
  'personal': ['name', 'dob', 'address', 'gender', 'father', 'mother'],
  'internship': ['internship', 'training', 'intern', 'company'],
  'digital': ['qr', 'barcode', 'digital signature', 'e-sign'],
};

const generateTags = (text, docType) => {
  const tags = new Set();
  const lowerText = text.toLowerCase();

  // Add type-based tag
  if (docType !== 'unknown') tags.add(docType.replace('_', ' '));

  // Add content-based tags
  Object.entries(TAG_RULES).forEach(([tag, keywords]) => {
    if (keywords.some(kw => lowerText.includes(kw))) {
      tags.add(tag);
    }
  });

  return Array.from(tags).slice(0, 6); // max 6 tags
};

// ─────────────────────────────────────────────
// MAIN PROCESSOR
// ─────────────────────────────────────────────

const processDocument = (rawText) => {
  const { type, confidence } = classifyDocument(rawText);
  const extractor = extractors[type] || extractors['unknown'];
  const metadata = extractor(rawText);
  const tags = generateTags(rawText, type);

  // Adjust confidence based on metadata richness
  const metaFieldCount = Object.keys(metadata).length;
  let finalConfidence = confidence;
  if (metaFieldCount >= 3) finalConfidence = Math.min(98, confidence + 5);
  if (metaFieldCount === 0) finalConfidence = Math.max(15, confidence - 15);
  if (rawText.length < 50) finalConfidence = Math.max(10, finalConfidence - 20);

  const notes = [];
  if (rawText.length < 100) notes.push('Low text content — OCR may need better image quality');
  if (metaFieldCount === 0) notes.push('No structured fields extracted — manual review recommended');
  if (confidence < 50) notes.push('Low classification confidence — consider manual classification');

  return {
    documentType: type,
    confidence: finalConfidence,
    metadata,
    tags,
    extractionNotes: notes.join('; ')
  };
};

module.exports = { processDocument };