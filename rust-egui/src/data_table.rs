use egui::{self, Color32, RichText};
use egui_extras::{Column, TableBuilder};

#[derive(Debug, Clone)]
struct Employee {
    name: String,
    email: String,
    role: String,
    department: String,
    salary: u32,
}

#[derive(Debug, Clone, PartialEq)]
enum SortColumn {
    Name,
    Email,
    Role,
    Department,
    Salary,
}

pub struct DataTableDemo {
    employees: Vec<Employee>,
    search: String,
    sort_column: SortColumn,
    sort_ascending: bool,
    page: usize,
    per_page: usize,
    selected_row: Option<usize>,
}

impl Default for DataTableDemo {
    fn default() -> Self {
        let departments = ["Engineering", "Marketing", "Sales", "HR", "Finance", "Design", "Support"];
        let roles = ["Junior Dev", "Senior Dev", "Manager", "Director", "Analyst", "Designer", "Lead"];
        let first_names = [
            "Alice", "Bob", "Charlie", "Diana", "Eve", "Frank", "Grace", "Hank",
            "Ivy", "Jack", "Karen", "Leo", "Mona", "Nick", "Olivia", "Paul",
            "Quinn", "Rachel", "Steve", "Tina", "Uma", "Victor", "Wendy", "Xander",
            "Yara", "Zach",
        ];
        let last_names = [
            "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller",
            "Davis", "Rodriguez", "Martinez", "Anderson", "Taylor", "Thomas",
            "Hernandez", "Moore", "Martin", "Jackson", "Thompson", "White", "Lopez",
        ];

        let mut employees = Vec::new();
        for i in 0..55 {
            let first = first_names[i % first_names.len()];
            let last = last_names[i % last_names.len()];
            let dept = departments[i % departments.len()];
            let role = roles[i % roles.len()];
            employees.push(Employee {
                name: format!("{} {}", first, last),
                email: format!(
                    "{}.{}@company.com",
                    first.to_lowercase(),
                    last.to_lowercase()
                ),
                role: role.to_string(),
                department: dept.to_string(),
                salary: 45000 + (i as u32 * 1731) % 80000,
            });
        }

        Self {
            employees,
            search: String::new(),
            sort_column: SortColumn::Name,
            sort_ascending: true,
            page: 0,
            per_page: 15,
            selected_row: None,
        }
    }
}

impl DataTableDemo {
    fn filtered_sorted_owned(&self) -> Vec<(usize, Employee)> {
        let search_lower = self.search.to_lowercase();
        let mut result: Vec<(usize, Employee)> = self
            .employees
            .iter()
            .enumerate()
            .filter(|(_, e)| {
                if search_lower.is_empty() {
                    return true;
                }
                e.name.to_lowercase().contains(&search_lower)
                    || e.email.to_lowercase().contains(&search_lower)
                    || e.role.to_lowercase().contains(&search_lower)
                    || e.department.to_lowercase().contains(&search_lower)
            })
            .map(|(i, e)| (i, e.clone()))
            .collect();

        result.sort_by(|(_, a), (_, b)| {
            let cmp = match self.sort_column {
                SortColumn::Name => a.name.cmp(&b.name),
                SortColumn::Email => a.email.cmp(&b.email),
                SortColumn::Role => a.role.cmp(&b.role),
                SortColumn::Department => a.department.cmp(&b.department),
                SortColumn::Salary => a.salary.cmp(&b.salary),
            };
            if self.sort_ascending {
                cmp
            } else {
                cmp.reverse()
            }
        });

        result
    }

    fn sort_header_text(sort_column: &SortColumn, sort_ascending: bool, col: &SortColumn) -> String {
        let arrow = if sort_column == col {
            if sort_ascending { " ^" } else { " v" }
        } else {
            ""
        };
        let name = match col {
            SortColumn::Name => "Name",
            SortColumn::Email => "Email",
            SortColumn::Role => "Role",
            SortColumn::Department => "Department",
            SortColumn::Salary => "Salary",
        };
        format!("{}{}", name, arrow)
    }

    pub fn show(&mut self, ui: &mut egui::Ui) {
        // Search bar
        ui.horizontal(|ui| {
            ui.label("Search:");
            if ui.text_edit_singleline(&mut self.search).changed() {
                self.page = 0;
            }
            ui.separator();
            ui.label("Per page:");
            egui::ComboBox::from_id_salt("per_page")
                .selected_text(format!("{}", self.per_page))
                .show_ui(ui, |ui| {
                    for &n in &[10usize, 15, 25, 50] {
                        if ui.selectable_value(&mut self.per_page, n, format!("{}", n)).clicked() {
                            self.page = 0;
                        }
                    }
                });
        });
        ui.separator();

        let data = self.filtered_sorted_owned();
        let total = data.len();
        let total_pages = if total == 0 { 0 } else { (total + self.per_page - 1) / self.per_page };
        let start = self.page * self.per_page;
        let end = (start + self.per_page).min(total);
        let page_data: Vec<(usize, Employee)> = data[start..end].to_vec();
        let selected_row = self.selected_row;

        let available_height = ui.available_height() - 40.0;

        // Pre-compute header texts
        let header_cols = [
            SortColumn::Name,
            SortColumn::Email,
            SortColumn::Role,
            SortColumn::Department,
            SortColumn::Salary,
        ];
        let header_texts: Vec<String> = header_cols
            .iter()
            .map(|col| Self::sort_header_text(&self.sort_column, self.sort_ascending, col))
            .collect();

        let mut clicked_sort: Option<SortColumn> = None;
        let mut clicked_row: Option<usize> = None;

        TableBuilder::new(ui)
            .striped(true)
            .resizable(true)
            .cell_layout(egui::Layout::left_to_right(egui::Align::Center))
            .column(Column::auto().at_least(120.0))
            .column(Column::auto().at_least(200.0))
            .column(Column::auto().at_least(100.0))
            .column(Column::auto().at_least(100.0))
            .column(Column::auto().at_least(80.0))
            .min_scrolled_height(0.0)
            .max_scroll_height(available_height)
            .header(24.0, |mut header| {
                for (i, col) in header_cols.iter().enumerate() {
                    header.col(|ui| {
                        if ui
                            .button(RichText::new(&header_texts[i]).strong().color(Color32::from_rgb(130, 170, 255)))
                            .clicked()
                        {
                            clicked_sort = Some(col.clone());
                        }
                    });
                }
            })
            .body(|body| {
                body.rows(22.0, page_data.len(), |mut row| {
                    let idx = row.index();
                    let (original_idx, emp) = &page_data[idx];
                    let is_selected = selected_row == Some(*original_idx);

                    row.set_selected(is_selected);

                    row.col(|ui| {
                        if ui.selectable_label(is_selected, &emp.name).clicked() {
                            clicked_row = Some(*original_idx);
                        }
                    });
                    row.col(|ui| {
                        ui.label(&emp.email);
                    });
                    row.col(|ui| {
                        ui.label(&emp.role);
                    });
                    row.col(|ui| {
                        ui.label(&emp.department);
                    });
                    row.col(|ui| {
                        ui.label(format!("${:>6}", emp.salary));
                    });
                });
            });

        // Apply deferred mutations
        if let Some(col) = clicked_sort {
            if self.sort_column == col {
                self.sort_ascending = !self.sort_ascending;
            } else {
                self.sort_column = col;
                self.sort_ascending = true;
            }
        }
        if let Some(row) = clicked_row {
            self.selected_row = Some(row);
        }

        // Pagination
        ui.horizontal(|ui| {
            ui.label(format!(
                "Showing {}-{} of {} | Page {} of {}",
                if total == 0 { 0 } else { start + 1 },
                end,
                total,
                if total_pages == 0 { 0 } else { self.page + 1 },
                total_pages
            ));
            ui.separator();
            if ui
                .add_enabled(self.page > 0, egui::Button::new("<< First"))
                .clicked()
            {
                self.page = 0;
            }
            if ui
                .add_enabled(self.page > 0, egui::Button::new("< Prev"))
                .clicked()
            {
                self.page = self.page.saturating_sub(1);
            }
            if ui
                .add_enabled(
                    total_pages > 0 && self.page < total_pages - 1,
                    egui::Button::new("Next >"),
                )
                .clicked()
            {
                self.page += 1;
            }
            if ui
                .add_enabled(
                    total_pages > 0 && self.page < total_pages - 1,
                    egui::Button::new("Last >>"),
                )
                .clicked()
            {
                self.page = total_pages.saturating_sub(1);
            }
        });
    }
}
