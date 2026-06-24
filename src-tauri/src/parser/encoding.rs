use encoding_rs::GB18030;

pub struct DecodedText {
    pub content: String,
    pub encoding: String,
}

pub fn decode_text(bytes: &[u8]) -> DecodedText {
    if bytes.starts_with(&[0xEF, 0xBB, 0xBF]) {
        if let Ok(content) = String::from_utf8(bytes[3..].to_vec()) {
            return DecodedText {
                content,
                encoding: "utf-8-bom".to_string(),
            };
        }
    }

    if let Ok(content) = String::from_utf8(bytes.to_vec()) {
        return DecodedText {
            content,
            encoding: "utf-8".to_string(),
        };
    }

    let (cow, _, had_errors) = GB18030.decode(bytes);
    if !had_errors {
        return DecodedText {
            content: cow.into_owned(),
            encoding: "gb18030".to_string(),
        };
    }

    DecodedText {
        content: String::from_utf8_lossy(bytes).into_owned(),
        encoding: "lossy-utf-8".to_string(),
    }
}
