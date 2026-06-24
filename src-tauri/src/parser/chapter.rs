use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Chapter {
    pub id: String,
    pub title: String,
    pub chapter_index: usize,
    pub start_offset: usize,
    pub end_offset: usize,
}

pub fn parse_chapters(book_id: &str, text: &str) -> Vec<Chapter> {
    let mut headings: Vec<(usize, String)> = Vec::new();
    let mut offset = 0usize;

    for line in text.split_inclusive('\n') {
        let title = line.trim();
        if is_chapter_heading(title) {
            headings.push((offset, title.to_string()));
        }
        offset += line.len();
    }

    if headings.is_empty() {
        return virtual_chapters(book_id, text, 4200);
    }

    if headings.first().map(|(start, _)| *start).unwrap_or(0) > 0 {
        headings.insert(0, (0, "Prologue".to_string()));
    }

    headings
        .iter()
        .enumerate()
        .map(|(index, (start_offset, title))| {
            let end_offset = headings
                .get(index + 1)
                .map(|(next_offset, _)| *next_offset)
                .unwrap_or_else(|| text.len());

            Chapter {
                id: format!("{book_id}-{index}"),
                title: title.clone(),
                chapter_index: index,
                start_offset: *start_offset,
                end_offset,
            }
        })
        .collect()
}

fn virtual_chapters(book_id: &str, text: &str, chunk_chars: usize) -> Vec<Chapter> {
    let mut starts = vec![0usize];
    let mut count = 0usize;

    for (byte_index, _) in text.char_indices() {
        if count >= chunk_chars {
            starts.push(byte_index);
            count = 0;
        }
        count += 1;
    }

    starts
        .iter()
        .enumerate()
        .map(|(index, start_offset)| Chapter {
            id: format!("{book_id}-{index}"),
            title: format!("Segment {}", index + 1),
            chapter_index: index,
            start_offset: *start_offset,
            end_offset: starts.get(index + 1).copied().unwrap_or_else(|| text.len()),
        })
        .collect()
}

fn is_chapter_heading(title: &str) -> bool {
    if title.is_empty() || title.chars().count() > 48 {
        return false;
    }

    let lower = title.to_ascii_lowercase();
    if lower.starts_with("chapter ") || lower.starts_with("chapter\t") {
        return true;
    }

    let mut chars = title.chars();
    if chars.next() == Some('第') {
        let prefix: String = title.chars().take(16).collect();
        return prefix.contains('章') || prefix.contains('节') || prefix.contains('回');
    }

    if title.starts_with('卷') && title.chars().count() <= 20 {
        return true;
    }

    false
}
