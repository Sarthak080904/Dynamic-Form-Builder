CREATE TABLE forms (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE form_fields (
    id SERIAL PRIMARY KEY,
    form_id INTEGER REFERENCES forms(id) ON DELETE CASCADE,
    field_type VARCHAR(50) NOT NULL,
    field_key VARCHAR(100) NOT NULL,
    field_label VARCHAR(255) NOT NULL,
    field_placeholder VARCHAR(255),
    field_required BOOLEAN DEFAULT FALSE,
    field_options JSONB,
    field_order INTEGER DEFAULT 0,
    field_columns JSONB,
    field_rows INTEGER DEFAULT 1,
    is_section BOOLEAN DEFAULT FALSE,
    labeled_rows JSONB,
    default_value TEXT,
    min NUMERIC,
    max NUMERIC,
    min_date DATE,
    max_date DATE,
    unique (field_key, form_id)
);

CREATE TABLE form_responses (
    id SERIAL PRIMARY KEY,
    form_id INTEGER REFERENCES forms(id) ON DELETE CASCADE,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE response_data (
    id SERIAL PRIMARY KEY,
    response_id INTEGER REFERENCES form_responses(id) ON DELETE CASCADE,
    field_id INTEGER REFERENCES form_fields(id) ON DELETE SET NULL,
    field_value TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_form_fields_form_id ON form_fields(form_id);
CREATE INDEX idx_form_responses_form_id ON form_responses(form_id);
CREATE INDEX idx_response_data_response_id ON response_data(response_id);
CREATE INDEX idx_response_data_field_id ON response_data(field_id);


-- ALTER TABLE form_fields ADD COLUMN custom_email_regex TEXT;
-- ALTER TABLE form_fields ADD COLUMN min_file_size NUMERIC;
-- ALTER TABLE form_fields ADD COLUMN max_file_size NUMERIC;
-- ALTER TABLE form_fields ADD COLUMN file_size_unit VARCHAR(10) DEFAULT 'MB';