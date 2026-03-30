use egui::{self, Color32, RichText};

#[derive(Debug, Clone, PartialEq)]
enum Priority {
    High,
    Medium,
    Low,
}

impl Priority {
    fn color(&self) -> Color32 {
        match self {
            Priority::High => Color32::from_rgb(220, 60, 60),
            Priority::Medium => Color32::from_rgb(220, 180, 50),
            Priority::Low => Color32::from_rgb(60, 180, 100),
        }
    }

    fn label(&self) -> &str {
        match self {
            Priority::High => "High",
            Priority::Medium => "Medium",
            Priority::Low => "Low",
        }
    }
}

#[derive(Debug, Clone)]
struct Card {
    id: usize,
    title: String,
    description: String,
    priority: Priority,
}

#[derive(Debug, Clone, PartialEq)]
enum Column {
    Todo,
    InProgress,
    Done,
}

impl Column {
    fn label(&self) -> &str {
        match self {
            Column::Todo => "To Do",
            Column::InProgress => "In Progress",
            Column::Done => "Done",
        }
    }

    fn all() -> Vec<Column> {
        vec![Column::Todo, Column::InProgress, Column::Done]
    }
}

pub struct KanbanDemo {
    cards: Vec<(Column, Card)>,
    next_id: usize,
    new_title: String,
    new_description: String,
    new_priority: Priority,
    new_column: Column,
}

impl Default for KanbanDemo {
    fn default() -> Self {
        let cards = vec![
            (
                Column::Todo,
                Card {
                    id: 0,
                    title: "Design UI mockups".into(),
                    description: "Create wireframes for the new dashboard".into(),
                    priority: Priority::High,
                },
            ),
            (
                Column::Todo,
                Card {
                    id: 1,
                    title: "Write unit tests".into(),
                    description: "Cover the auth module with tests".into(),
                    priority: Priority::Medium,
                },
            ),
            (
                Column::InProgress,
                Card {
                    id: 2,
                    title: "Implement login".into(),
                    description: "OAuth2 integration with Google".into(),
                    priority: Priority::High,
                },
            ),
            (
                Column::InProgress,
                Card {
                    id: 3,
                    title: "Database migration".into(),
                    description: "Add new user preferences table".into(),
                    priority: Priority::Low,
                },
            ),
            (
                Column::Done,
                Card {
                    id: 4,
                    title: "Setup CI/CD".into(),
                    description: "GitHub Actions pipeline".into(),
                    priority: Priority::Medium,
                },
            ),
        ];
        Self {
            cards,
            next_id: 5,
            new_title: String::new(),
            new_description: String::new(),
            new_priority: Priority::Medium,
            new_column: Column::Todo,
        }
    }
}

impl KanbanDemo {
    pub fn show(&mut self, ui: &mut egui::Ui) {
        // Add card form
        ui.horizontal(|ui| {
            ui.label("Title:");
            ui.text_edit_singleline(&mut self.new_title);
            ui.label("Desc:");
            ui.text_edit_singleline(&mut self.new_description);
            ui.label("Priority:");
            egui::ComboBox::from_id_salt("new_priority")
                .selected_text(self.new_priority.label())
                .show_ui(ui, |ui| {
                    ui.selectable_value(&mut self.new_priority, Priority::High, "High");
                    ui.selectable_value(&mut self.new_priority, Priority::Medium, "Medium");
                    ui.selectable_value(&mut self.new_priority, Priority::Low, "Low");
                });
            if ui.button("Add Card").clicked() && !self.new_title.is_empty() {
                self.cards.push((
                    self.new_column.clone(),
                    Card {
                        id: self.next_id,
                        title: self.new_title.clone(),
                        description: self.new_description.clone(),
                        priority: self.new_priority.clone(),
                    },
                ));
                self.next_id += 1;
                self.new_title.clear();
                self.new_description.clear();
            }
        });
        ui.separator();

        // Columns
        let columns = Column::all();
        ui.columns(columns.len(), |cols| {
            for (col_idx, col) in columns.iter().enumerate() {
                let ui = &mut cols[col_idx];
                let count = self.cards.iter().filter(|(c, _)| c == col).count();
                ui.vertical_centered(|ui| {
                    ui.heading(
                        RichText::new(format!("{} ({})", col.label(), count))
                            .size(16.0)
                            .color(Color32::from_rgb(130, 170, 255)),
                    );
                });
                ui.separator();

                egui::ScrollArea::vertical()
                    .id_salt(format!("kanban_col_{}", col_idx))
                    .show(ui, |ui| {
                        let card_ids: Vec<usize> = self
                            .cards
                            .iter()
                            .filter(|(c, _)| c == col)
                            .map(|(_, card)| card.id)
                            .collect();

                        for card_id in card_ids {
                            let idx = self.cards.iter().position(|(_, c)| c.id == card_id);
                            if let Some(idx) = idx {
                                let mut delete = false;
                                let mut move_to: Option<Column> = None;

                                let card = &self.cards[idx].1;
                                let priority_color = card.priority.color();

                                egui::Frame::NONE
                                    .fill(Color32::from_rgb(40, 42, 54))
                                    .corner_radius(6.0)
                                    .inner_margin(10.0)
                                    .stroke(egui::Stroke::new(2.0, priority_color))
                                    .show(ui, |ui| {
                                        ui.set_min_width(ui.available_width());
                                        ui.horizontal(|ui| {
                                            ui.label(
                                                RichText::new(&card.title)
                                                    .size(14.0)
                                                    .strong()
                                                    .color(Color32::WHITE),
                                            );
                                            ui.with_layout(
                                                egui::Layout::right_to_left(egui::Align::Center),
                                                |ui| {
                                                    if ui
                                                        .small_button(
                                                            RichText::new("X")
                                                                .color(Color32::from_rgb(200, 80, 80)),
                                                        )
                                                        .clicked()
                                                    {
                                                        delete = true;
                                                    }
                                                },
                                            );
                                        });
                                        ui.label(
                                            RichText::new(&card.description)
                                                .size(12.0)
                                                .color(Color32::LIGHT_GRAY),
                                        );
                                        ui.horizontal(|ui| {
                                            ui.label(
                                                RichText::new(card.priority.label())
                                                    .size(11.0)
                                                    .color(priority_color)
                                                    .strong(),
                                            );
                                            ui.separator();
                                            ui.label(
                                                RichText::new("Move to:").size(11.0).color(Color32::GRAY),
                                            );
                                            for target in Column::all() {
                                                if &target != col {
                                                    if ui.small_button(target.label()).clicked() {
                                                        move_to = Some(target);
                                                    }
                                                }
                                            }
                                        });
                                    });
                                ui.add_space(6.0);

                                if delete {
                                    self.cards.remove(idx);
                                } else if let Some(target) = move_to {
                                    self.cards[idx].0 = target;
                                }
                            }
                        }
                    });
            }
        });
    }
}
