# Data Extractor

## Description
Extracts, transforms, and structures unstructured data from text, URLs, or documents into clean JSON or CSV format.

## Instructions
1. Accept the data source from the user (raw text, URL, or file reference)
2. Identify the data type and structure present in the source
3. Extract all relevant data points
4. Normalize values (dates, numbers, currencies) to consistent formats
5. Deduplicate entries if applicable
6. Validate extracted data for completeness
7. Structure the output according to the requested format (JSON or CSV)
8. Include metadata: source, extraction timestamp, record count, confidence
9. Flag any ambiguous or low-confidence extractions

## Output Format
JSON with:
- `metadata`: source, timestamp, recordCount, confidence
- `schema`: array of field definitions (name, type, description)
- `data`: array of extracted records
- `warnings`: array of ambiguity or quality warnings

## Category
Utility

## Tags
data, extraction, transformation, etl, parsing
