CREATE TABLE inspections (
                             id BIGINT AUTO_INCREMENT PRIMARY KEY,

                             company_id BIGINT NOT NULL,
                             template_id BIGINT NOT NULL,

                             company_snapshot JSON NOT NULL,
                             template_snapshot JSON NOT NULL,
                             template_version INT NOT NULL,

                             answers_json JSON NOT NULL,

                             result VARCHAR(30) NOT NULL,

                             created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

                             CONSTRAINT fk_inspection_company
                                 FOREIGN KEY (company_id)
                                     REFERENCES companies(id),

                             CONSTRAINT fk_inspection_template
                                 FOREIGN KEY (template_id)
                                     REFERENCES templates(id)
);