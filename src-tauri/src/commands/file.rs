use serde::Serialize;
use std::collections::hash_map::DefaultHasher;
use std::fs;
use std::hash::{Hash, Hasher};
use std::path::Path;

use crate::parser::chapter::{parse_chapters, Chapter};
use crate::parser::encoding::decode_text;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BookRecord {
    pub id: String,
    pub title: String,
    pub author: Option<String>,
    pub file_path: String,
    pub file_hash: String,
    pub format: String,
    pub encoding: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BookImportResult {
    pub book: BookRecord,
    pub chapters: Vec<Chapter>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ChapterContent {
    pub content: String,
}

#[tauri::command]
pub fn open_book_file(path: String) -> Result<BookImportResult, String> {
    let bytes = fs::read(&path).map_err(|error| format!("failed to read file: {error}"))?;
    let decoded = decode_text(&bytes);
    let file_path = Path::new(&path);
    let title = file_path
        .file_stem()
        .and_then(|stem| stem.to_str())
        .unwrap_or("Untitled")
        .to_string();
    let format = file_path
        .extension()
        .and_then(|ext| ext.to_str())
        .unwrap_or("txt")
        .to_ascii_lowercase();
    let file_hash = hash_bytes(&bytes);
    let book_id = format!("book-{file_hash}");
    let chapters = parse_chapters(&book_id, &decoded.content);

    Ok(BookImportResult {
        book: BookRecord {
            id: book_id,
            title,
            author: None,
            file_path: path,
            file_hash,
            format,
            encoding: decoded.encoding,
        },
        chapters,
    })
}

#[tauri::command]
pub fn get_chapter_content(
    path: String,
    start_offset: usize,
    end_offset: usize,
) -> Result<ChapterContent, String> {
    let bytes = fs::read(&path).map_err(|error| format!("failed to read file: {error}"))?;
    let decoded = decode_text(&bytes);
    let content = decoded
        .content
        .get(start_offset..end_offset)
        .ok_or_else(|| "invalid chapter byte range".to_string())?
        .trim()
        .to_string();

    Ok(ChapterContent { content })
}

fn hash_bytes(bytes: &[u8]) -> String {
    let mut hasher = DefaultHasher::new();
    bytes.hash(&mut hasher);
    format!("{:x}", hasher.finish())
}
