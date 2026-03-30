use egui::{self, Align, Color32, Layout, RichText, Vec2};

#[derive(Debug, Clone, PartialEq)]
enum Sender {
    User,
    Bot,
}

#[derive(Debug, Clone)]
struct Message {
    text: String,
    sender: Sender,
    timestamp: String,
}

pub struct ChatDemo {
    messages: Vec<Message>,
    input: String,
    scroll_to_bottom: bool,
}

impl Default for ChatDemo {
    fn default() -> Self {
        Self {
            messages: vec![
                Message {
                    text: "Hello! I'm the echo bot. I'll reverse whatever you say!".into(),
                    sender: Sender::Bot,
                    timestamp: "12:00".into(),
                },
            ],
            input: String::new(),
            scroll_to_bottom: false,
        }
    }
}

impl ChatDemo {
    fn send_message(&mut self) {
        let text = self.input.trim().to_string();
        if text.is_empty() {
            return;
        }
        let now = chrono::Local::now().format("%H:%M").to_string();
        self.messages.push(Message {
            text: text.clone(),
            sender: Sender::User,
            timestamp: now.clone(),
        });
        let reversed: String = text.chars().rev().collect();
        self.messages.push(Message {
            text: reversed,
            sender: Sender::Bot,
            timestamp: now,
        });
        self.input.clear();
        self.scroll_to_bottom = true;
    }

    pub fn show(&mut self, ui: &mut egui::Ui) {
        let available = ui.available_size();
        let input_height = 50.0;
        let chat_height = available.y - input_height - 16.0;

        // Messages area
        egui::Frame::NONE
            .fill(Color32::from_rgb(25, 27, 35))
            .inner_margin(8.0)
            .corner_radius(4.0)
            .show(ui, |ui| {
                let scroll = egui::ScrollArea::vertical()
                    .max_height(chat_height)
                    .auto_shrink([false, false])
                    .stick_to_bottom(true);

                scroll.show(ui, |ui| {
                    for msg in &self.messages {
                        self.render_message(ui, msg);
                        ui.add_space(4.0);
                    }
                    if self.scroll_to_bottom {
                        ui.scroll_to_cursor(Some(Align::BOTTOM));
                        self.scroll_to_bottom = false;
                    }
                });
            });

        ui.add_space(4.0);

        // Input area
        ui.horizontal(|ui| {
            let response = ui.add_sized(
                Vec2::new(ui.available_width() - 70.0, 36.0),
                egui::TextEdit::singleline(&mut self.input)
                    .hint_text("Type a message...")
                    .font(egui::FontId::proportional(15.0)),
            );

            let enter_pressed = response.lost_focus()
                && ui.input(|i| i.key_pressed(egui::Key::Enter));

            if ui
                .add_sized(
                    Vec2::new(60.0, 36.0),
                    egui::Button::new(RichText::new("Send").size(14.0)),
                )
                .clicked()
                || enter_pressed
            {
                self.send_message();
                response.request_focus();
            }
        });
    }

    fn render_message(&self, ui: &mut egui::Ui, msg: &Message) {
        let is_user = msg.sender == Sender::User;
        let (bg, align) = if is_user {
            (Color32::from_rgb(40, 80, 160), Layout::right_to_left(Align::TOP))
        } else {
            (Color32::from_rgb(55, 58, 68), Layout::left_to_right(Align::TOP))
        };

        ui.with_layout(align, |ui| {
            egui::Frame::NONE
                .fill(bg)
                .corner_radius(12.0)
                .inner_margin(egui::Margin::symmetric(12, 8))
                .show(ui, |ui| {
                    ui.set_max_width(400.0);
                    ui.vertical(|ui| {
                        let label = if is_user { "You" } else { "Bot" };
                        ui.label(
                            RichText::new(label)
                                .size(11.0)
                                .color(Color32::from_rgb(180, 180, 180))
                                .strong(),
                        );
                        ui.label(RichText::new(&msg.text).size(14.0).color(Color32::WHITE));
                        ui.label(
                            RichText::new(&msg.timestamp)
                                .size(10.0)
                                .color(Color32::from_rgb(140, 140, 140)),
                        );
                    });
                });
        });
    }
}
