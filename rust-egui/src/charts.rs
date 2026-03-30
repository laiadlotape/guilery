use egui::{self, Color32, RichText};
use egui_plot::{Bar, BarChart, Legend, Line, Plot, PlotPoints, Points};
use rand::Rng;

#[derive(Debug, Clone, PartialEq)]
enum ChartTab {
    Line,
    Bar,
    Scatter,
    Area,
}

pub struct ChartsDemo {
    tab: ChartTab,
    line_data: Vec<Vec<[f64; 2]>>,
    bar_data: Vec<f64>,
    scatter_data: Vec<[f64; 3]>, // x, y, size
    area_data: Vec<[f64; 2]>,
}

impl Default for ChartsDemo {
    fn default() -> Self {
        let mut s = Self {
            tab: ChartTab::Line,
            line_data: Vec::new(),
            bar_data: Vec::new(),
            scatter_data: Vec::new(),
            area_data: Vec::new(),
        };
        s.randomize();
        s
    }
}

impl ChartsDemo {
    fn randomize(&mut self) {
        let mut rng = rand::thread_rng();

        // Line data: 3 series
        self.line_data.clear();
        for _ in 0..3 {
            let mut series = Vec::new();
            let mut y: f64 = rng.gen_range(10.0..50.0);
            for x in 0..50 {
                y += rng.gen_range(-3.0..3.0);
                series.push([x as f64, y]);
            }
            self.line_data.push(series);
        }

        // Bar data
        self.bar_data.clear();
        for _ in 0..10 {
            self.bar_data.push(rng.gen_range(5.0..100.0));
        }

        // Scatter data
        self.scatter_data.clear();
        for _ in 0..60 {
            self.scatter_data.push([
                rng.gen_range(-10.0..10.0),
                rng.gen_range(-10.0..10.0),
                rng.gen_range(2.0..8.0),
            ]);
        }

        // Area data
        self.area_data.clear();
        let mut y: f64 = 20.0;
        for x in 0..40 {
            y += rng.gen_range(-2.0..3.0);
            y = y.max(0.0);
            self.area_data.push([x as f64, y]);
        }
    }

    pub fn show(&mut self, ui: &mut egui::Ui) {
        ui.horizontal(|ui| {
            ui.selectable_value(&mut self.tab, ChartTab::Line, RichText::new("Line").size(14.0));
            ui.selectable_value(&mut self.tab, ChartTab::Bar, RichText::new("Bar").size(14.0));
            ui.selectable_value(
                &mut self.tab,
                ChartTab::Scatter,
                RichText::new("Scatter").size(14.0),
            );
            ui.selectable_value(&mut self.tab, ChartTab::Area, RichText::new("Area").size(14.0));
            ui.separator();
            if ui.button("Randomize Data").clicked() {
                self.randomize();
            }
        });
        ui.separator();

        match self.tab {
            ChartTab::Line => self.show_line(ui),
            ChartTab::Bar => self.show_bar(ui),
            ChartTab::Scatter => self.show_scatter(ui),
            ChartTab::Area => self.show_area(ui),
        }
    }

    fn show_line(&self, ui: &mut egui::Ui) {
        let colors = [
            Color32::from_rgb(100, 180, 255),
            Color32::from_rgb(255, 130, 100),
            Color32::from_rgb(100, 230, 130),
        ];
        let names = ["Series A", "Series B", "Series C"];

        Plot::new("line_plot")
            .legend(Legend::default())
            .height(ui.available_height() - 10.0)
            .show(ui, |plot_ui| {
                for (i, series) in self.line_data.iter().enumerate() {
                    let points: PlotPoints = series.iter().copied().collect();
                    plot_ui.line(
                        Line::new(points)
                            .name(names[i])
                            .color(colors[i])
                            .width(2.0),
                    );
                }
            });
    }

    fn show_bar(&self, ui: &mut egui::Ui) {
        let labels = [
            "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct",
        ];

        Plot::new("bar_plot")
            .legend(Legend::default())
            .height(ui.available_height() - 10.0)
            .show(ui, |plot_ui| {
                let bars: Vec<Bar> = self
                    .bar_data
                    .iter()
                    .enumerate()
                    .map(|(i, &v)| {
                        Bar::new(i as f64, v).name(if i < labels.len() { labels[i] } else { "?" })
                    })
                    .collect();
                plot_ui.bar_chart(
                    BarChart::new(bars)
                        .name("Monthly Sales")
                        .color(Color32::from_rgb(100, 180, 255)),
                );
            });
    }

    fn show_scatter(&self, ui: &mut egui::Ui) {
        Plot::new("scatter_plot")
            .legend(Legend::default())
            .data_aspect(1.0)
            .height(ui.available_height() - 10.0)
            .show(ui, |plot_ui| {
                let small: Vec<[f64; 2]> = self
                    .scatter_data
                    .iter()
                    .filter(|p| p[2] < 4.0)
                    .map(|p| [p[0], p[1]])
                    .collect();
                let medium: Vec<[f64; 2]> = self
                    .scatter_data
                    .iter()
                    .filter(|p| p[2] >= 4.0 && p[2] < 6.0)
                    .map(|p| [p[0], p[1]])
                    .collect();
                let large: Vec<[f64; 2]> = self
                    .scatter_data
                    .iter()
                    .filter(|p| p[2] >= 6.0)
                    .map(|p| [p[0], p[1]])
                    .collect();

                plot_ui.points(
                    Points::new(PlotPoints::from(small))
                        .name("Small")
                        .radius(4.0)
                        .color(Color32::from_rgb(100, 200, 255)),
                );
                plot_ui.points(
                    Points::new(PlotPoints::from(medium))
                        .name("Medium")
                        .radius(7.0)
                        .color(Color32::from_rgb(255, 200, 100)),
                );
                plot_ui.points(
                    Points::new(PlotPoints::from(large))
                        .name("Large")
                        .radius(10.0)
                        .color(Color32::from_rgb(255, 100, 130)),
                );
            });
    }

    fn show_area(&self, ui: &mut egui::Ui) {
        Plot::new("area_plot")
            .legend(Legend::default())
            .height(ui.available_height() - 10.0)
            .show(ui, |plot_ui| {
                let points: PlotPoints = self.area_data.iter().copied().collect();
                plot_ui.line(
                    Line::new(points)
                        .name("Revenue")
                        .color(Color32::from_rgb(100, 200, 150))
                        .fill(0.0)
                        .width(2.0),
                );
            });
    }
}
