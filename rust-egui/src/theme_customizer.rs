use egui::{self, Color32, RichText, Vec2};

#[derive(Debug, Clone)]
struct ThemeColors {
    primary: [f32; 3],
    background: [f32; 3],
    text: [f32; 3],
    accent: [f32; 3],
    panel_bg: [f32; 3],
}

impl ThemeColors {
    fn to_color32(c: &[f32; 3]) -> Color32 {
        Color32::from_rgb(
            (c[0] * 255.0) as u8,
            (c[1] * 255.0) as u8,
            (c[2] * 255.0) as u8,
        )
    }
}

#[derive(Debug, Clone, PartialEq)]
enum Preset {
    Dark,
    Light,
    Solarized,
    Nord,
    Dracula,
}

pub struct ThemeCustomizerDemo {
    colors: ThemeColors,
    font_size: f32,
    rounding: f32,
    spacing: f32,
    current_preset: Preset,
    preview_slider: f32,
    preview_text: String,
    preview_checkbox: bool,
}

impl Default for ThemeCustomizerDemo {
    fn default() -> Self {
        Self {
            colors: Self::dark_theme(),
            font_size: 14.0,
            rounding: 4.0,
            spacing: 8.0,
            current_preset: Preset::Dark,
            preview_slider: 0.5,
            preview_text: "Sample text".into(),
            preview_checkbox: true,
        }
    }
}

impl ThemeCustomizerDemo {
    fn dark_theme() -> ThemeColors {
        ThemeColors {
            primary: [0.51, 0.67, 1.0],
            background: [0.12, 0.13, 0.17],
            text: [0.9, 0.9, 0.9],
            accent: [0.39, 0.78, 0.47],
            panel_bg: [0.16, 0.17, 0.21],
        }
    }

    fn light_theme() -> ThemeColors {
        ThemeColors {
            primary: [0.2, 0.4, 0.8],
            background: [0.95, 0.95, 0.97],
            text: [0.1, 0.1, 0.1],
            accent: [0.2, 0.7, 0.3],
            panel_bg: [0.9, 0.9, 0.92],
        }
    }

    fn solarized_theme() -> ThemeColors {
        ThemeColors {
            primary: [0.15, 0.55, 0.82],
            background: [0.0, 0.17, 0.21],
            text: [0.51, 0.58, 0.55],
            accent: [0.52, 0.6, 0.0],
            panel_bg: [0.03, 0.21, 0.26],
        }
    }

    fn nord_theme() -> ThemeColors {
        ThemeColors {
            primary: [0.53, 0.75, 0.87],
            background: [0.18, 0.2, 0.25],
            text: [0.85, 0.87, 0.91],
            accent: [0.64, 0.74, 0.55],
            panel_bg: [0.23, 0.26, 0.32],
        }
    }

    fn dracula_theme() -> ThemeColors {
        ThemeColors {
            primary: [0.74, 0.58, 0.98],
            background: [0.16, 0.16, 0.21],
            text: [0.97, 0.97, 0.95],
            accent: [0.31, 0.98, 0.48],
            panel_bg: [0.26, 0.28, 0.35],
        }
    }

    fn apply_preset(&mut self, preset: &Preset) {
        self.colors = match preset {
            Preset::Dark => Self::dark_theme(),
            Preset::Light => Self::light_theme(),
            Preset::Solarized => Self::solarized_theme(),
            Preset::Nord => Self::nord_theme(),
            Preset::Dracula => Self::dracula_theme(),
        };
    }

    pub fn show(&mut self, ui: &mut egui::Ui, ctx: &egui::Context) {
        ui.columns(2, |cols| {
            // Left column: Controls
            let ui = &mut cols[0];
            ui.heading(RichText::new("Theme Settings").size(18.0));
            ui.separator();

            ui.label("Presets:");
            ui.horizontal(|ui| {
                for preset in &[Preset::Dark, Preset::Light, Preset::Solarized, Preset::Nord, Preset::Dracula] {
                    let label = match preset {
                        Preset::Dark => "Dark",
                        Preset::Light => "Light",
                        Preset::Solarized => "Solarized",
                        Preset::Nord => "Nord",
                        Preset::Dracula => "Dracula",
                    };
                    if ui.selectable_value(&mut self.current_preset, preset.clone(), label).clicked() {
                        self.apply_preset(preset);
                    }
                }
            });

            ui.add_space(12.0);
            ui.label("Colors:");
            ui.horizontal(|ui| {
                ui.label("Primary:");
                ui.color_edit_button_rgb(&mut self.colors.primary);
            });
            ui.horizontal(|ui| {
                ui.label("Background:");
                ui.color_edit_button_rgb(&mut self.colors.background);
            });
            ui.horizontal(|ui| {
                ui.label("Text:");
                ui.color_edit_button_rgb(&mut self.colors.text);
            });
            ui.horizontal(|ui| {
                ui.label("Accent:");
                ui.color_edit_button_rgb(&mut self.colors.accent);
            });
            ui.horizontal(|ui| {
                ui.label("Panel BG:");
                ui.color_edit_button_rgb(&mut self.colors.panel_bg);
            });

            ui.add_space(12.0);
            ui.label("Font Size:");
            ui.add(egui::Slider::new(&mut self.font_size, 10.0..=24.0));

            ui.label("Rounding:");
            ui.add(egui::Slider::new(&mut self.rounding, 0.0..=16.0));

            ui.label("Spacing:");
            ui.add(egui::Slider::new(&mut self.spacing, 2.0..=20.0));

            ui.add_space(16.0);
            if ui.button(RichText::new("Apply Theme").size(15.0)).clicked() {
                let mut visuals = ctx.style().visuals.clone();
                let bg = ThemeColors::to_color32(&self.colors.background);
                let panel = ThemeColors::to_color32(&self.colors.panel_bg);
                let text = ThemeColors::to_color32(&self.colors.text);
                let accent = ThemeColors::to_color32(&self.colors.accent);

                visuals.override_text_color = Some(text);
                visuals.panel_fill = panel;
                visuals.window_fill = bg;
                visuals.extreme_bg_color = bg;
                visuals.widgets.noninteractive.bg_fill = panel;
                visuals.widgets.inactive.bg_fill = panel;
                visuals.widgets.hovered.bg_fill = accent.gamma_multiply(0.3);
                visuals.widgets.active.bg_fill = accent.gamma_multiply(0.5);
                let r = egui::CornerRadius::same(self.rounding as u8);
                visuals.widgets.noninteractive.corner_radius = r;
                visuals.widgets.inactive.corner_radius = r;
                visuals.widgets.hovered.corner_radius = r;
                visuals.widgets.active.corner_radius = r;
                visuals.window_corner_radius = r;

                ctx.set_visuals(visuals);

                let mut style = (*ctx.style()).clone();
                style.spacing.item_spacing = Vec2::splat(self.spacing);
                style.override_font_id = Some(egui::FontId::proportional(self.font_size));
                ctx.set_style(style);
            }

            if ui.button("Reset to Default").clicked() {
                ctx.set_visuals(egui::Visuals::dark());
                let mut style = (*ctx.style()).clone();
                style.spacing.item_spacing = Vec2::new(8.0, 3.0);
                style.override_font_id = None;
                ctx.set_style(style);
                *self = Self::default();
            }

            // Right column: Preview
            let ui = &mut cols[1];
            let primary = ThemeColors::to_color32(&self.colors.primary);
            let bg = ThemeColors::to_color32(&self.colors.panel_bg);
            let text_color = ThemeColors::to_color32(&self.colors.text);
            let accent = ThemeColors::to_color32(&self.colors.accent);

            egui::Frame::NONE
                .fill(bg)
                .corner_radius(self.rounding)
                .inner_margin(16.0)
                .stroke(egui::Stroke::new(1.0, primary))
                .show(ui, |ui| {
                    ui.label(
                        RichText::new("Preview Panel")
                            .size(self.font_size + 4.0)
                            .strong()
                            .color(primary),
                    );
                    ui.separator();

                    ui.label(
                        RichText::new("This is sample body text that shows the text color.")
                            .size(self.font_size)
                            .color(text_color),
                    );

                    ui.add_space(8.0);
                    ui.label(
                        RichText::new("Accent colored text for emphasis.")
                            .size(self.font_size)
                            .color(accent),
                    );

                    ui.add_space(8.0);
                    ui.horizontal(|ui| {
                        ui.label(RichText::new("Input:").size(self.font_size).color(text_color));
                        ui.text_edit_singleline(&mut self.preview_text);
                    });

                    ui.add_space(4.0);
                    ui.add(egui::Slider::new(&mut self.preview_slider, 0.0..=1.0).text("Slider"));

                    ui.add_space(4.0);
                    ui.checkbox(&mut self.preview_checkbox, "Checkbox option");

                    ui.add_space(4.0);
                    ui.horizontal(|ui| {
                        let _ = ui.button("Button A");
                        let _ = ui.button("Button B");
                        let _ = ui.button("Button C");
                    });

                    ui.add_space(8.0);
                    let bar_rect = ui.allocate_space(Vec2::new(ui.available_width(), 16.0)).1;
                    let painter = ui.painter_at(bar_rect);
                    painter.rect_filled(bar_rect, self.rounding, Color32::from_rgb(50, 50, 50));
                    let fill = egui::Rect::from_min_size(
                        bar_rect.min,
                        Vec2::new(bar_rect.width() * 0.65, bar_rect.height()),
                    );
                    painter.rect_filled(fill, self.rounding, accent);
                    painter.text(
                        bar_rect.center(),
                        egui::Align2::CENTER_CENTER,
                        "65%",
                        egui::FontId::proportional(11.0),
                        text_color,
                    );
                });
        });
    }
}
