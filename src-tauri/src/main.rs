mod commands;
mod parser;

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            commands::file::open_book_file,
            commands::file::get_chapter_content
        ])
        .run(tauri::generate_context!())
        .expect("failed to run W Reader");
}
