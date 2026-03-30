use egui::{self, Color32, RichText};
use egui_plot::{Bar, BarChart, Legend, Line, Plot, PlotPoints};
use rand::Rng;

struct KpiCard {
    label: String,
    value: f64,
    suffix: String,
    color: Color32,
}

pub struct DashboardDemo {
    total_users: f64,
    revenue: f64,
    orders: f64,
    trend_data: Vec<[f64; 2]>,
    category_data: Vec<f64>,
    activity_log: Vec<String>,
    last_update: f64,
}

impl Default for DashboardDemo {
    fn default() -> Self {
        let mut rng = rand::thread_rng();
        let mut trend = Vec::new();
        let mut y: f64 = 100.0;
        for x in 0..30 {
            y += rng.gen_range(-5.0..7.0);
            y = y.max(50.0);
            trend.push([x as f64, y]);
        }

        Self {
            total_users: 12847.0,
            revenue: 284930.0,
            orders: 1583.0,
            trend_data: trend,
            category_data: vec![45.0, 72.0, 38.0, 91.0, 56.0],
            activity_log: vec![
                "User alice@co.com signed up".into(),
                "Order #1583 completed ($129.99)".into(),
                "New review posted (5 stars)".into(),
                "Payment processed for order #1581".into(),
                "User bob@co.com updated profile".into(),
                "Campaign 'Summer Sale' started".into(),
                "Server response time: 42ms avg".into(),
                "Daily backup completed".into(),
            ],
            last_update: 0.0,
        }
    }
}

impl DashboardDemo {
    pub fn show(&mut self, ui: &mut egui::Ui, ctx: &egui::Context) {
        ctx.request_repaint();

        let now = ctx.input(|i| i.time);
        if now - self.last_update > 2.0 {
            self.last_update = now;
            let mut rng = rand::thread_rng();
            self.total_users += rng.gen_range(0.0..5.0);
            self.revenue += rng.gen_range(10.0..200.0);
            self.orders += rng.gen_range(0.0..2.0);

            // Add new trend point
            let last_y = self.trend_data.last().map(|p| p[1]).unwrap_or(100.0);
            let new_x = self.trend_data.len() as f64;
            let new_y = (last_y + rng.gen_range(-3.0..5.0)).max(50.0);
            self.trend_data.push([new_x, new_y]);
            if self.trend_data.len() > 60 {
                self.trend_data.remove(0);
                for (i, p) in self.trend_data.iter_mut().enumerate() {
                    p[0] = i as f64;
                }
            }
        }

        egui::ScrollArea::vertical().show(ui, |ui| {
            // KPI Cards
            let cards = vec![
                KpiCard {
                    label: "Total Users".into(),
                    value: self.total_users,
                    suffix: "".into(),
                    color: Color32::from_rgb(100, 180, 255),
                },
                KpiCard {
                    label: "Revenue".into(),
                    value: self.revenue,
                    suffix: "$".into(),
                    color: Color32::from_rgb(100, 220, 130),
                },
                KpiCard {
                    label: "Orders".into(),
                    value: self.orders,
                    suffix: "".into(),
                    color: Color32::from_rgb(255, 180, 100),
                },
            ];

            ui.columns(cards.len(), |cols| {
                for (i, card) in cards.iter().enumerate() {
                    let ui = &mut cols[i];
                    egui::Frame::NONE
                        .fill(Color32::from_rgb(35, 38, 48))
                        .corner_radius(8.0)
                        .inner_margin(16.0)
                        .stroke(egui::Stroke::new(1.0, card.color))
                        .show(ui, |ui| {
                            ui.vertical_centered(|ui| {
                                ui.label(
                                    RichText::new(&card.label)
                                        .size(13.0)
                                        .color(Color32::GRAY),
                                );
                                let text = if card.suffix == "$" {
                                    format!("${:.0}", card.value)
                                } else {
                                    format!("{:.0}{}", card.value, card.suffix)
                                };
                                ui.label(
                                    RichText::new(text)
                                        .size(28.0)
                                        .strong()
                                        .color(card.color),
                                );
                            });
                        });
                }
            });

            ui.add_space(12.0);

            // Charts row
            ui.columns(2, |cols| {
                // Trend chart
                let ui = &mut cols[0];
                ui.label(
                    RichText::new("Revenue Trend")
                        .size(15.0)
                        .color(Color32::from_rgb(130, 170, 255)),
                );
                let points: PlotPoints = self.trend_data.iter().copied().collect();
                Plot::new("dashboard_trend")
                    .legend(Legend::default())
                    .height(200.0)
                    .show(ui, |plot_ui| {
                        plot_ui.line(
                            Line::new(points)
                                .name("Revenue")
                                .color(Color32::from_rgb(100, 220, 130))
                                .width(2.0),
                        );
                    });

                // Category bar chart
                let ui = &mut cols[1];
                ui.label(
                    RichText::new("Sales by Category")
                        .size(15.0)
                        .color(Color32::from_rgb(130, 170, 255)),
                );
                let labels = ["Electronics", "Clothing", "Food", "Books", "Other"];
                let bars: Vec<Bar> = self
                    .category_data
                    .iter()
                    .enumerate()
                    .map(|(i, &v)| Bar::new(i as f64, v).name(labels[i]))
                    .collect();
                Plot::new("dashboard_categories")
                    .legend(Legend::default())
                    .height(200.0)
                    .show(ui, |plot_ui| {
                        plot_ui.bar_chart(
                            BarChart::new(bars)
                                .name("Sales")
                                .color(Color32::from_rgb(255, 180, 100)),
                        );
                    });
            });

            ui.add_space(12.0);

            // Activity log
            ui.label(
                RichText::new("Activity Log")
                    .size(15.0)
                    .color(Color32::from_rgb(130, 170, 255)),
            );

            egui::Frame::NONE
                .fill(Color32::from_rgb(30, 32, 40))
                .corner_radius(4.0)
                .inner_margin(8.0)
                .show(ui, |ui| {
                    for (i, event) in self.activity_log.iter().enumerate() {
                        let bg = if i % 2 == 0 {
                            Color32::from_rgb(35, 38, 48)
                        } else {
                            Color32::TRANSPARENT
                        };
                        egui::Frame::NONE
                            .fill(bg)
                            .inner_margin(egui::Margin::symmetric(8, 4))
                            .show(ui, |ui| {
                                ui.horizontal(|ui| {
                                    ui.label(
                                        RichText::new("*")
                                            .color(Color32::from_rgb(100, 200, 150))
                                            .monospace(),
                                    );
                                    ui.label(
                                        RichText::new(event)
                                            .size(13.0)
                                            .color(Color32::LIGHT_GRAY),
                                    );
                                });
                            });
                    }
                });
        });
    }
}
