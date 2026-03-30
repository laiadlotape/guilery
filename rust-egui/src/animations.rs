use egui::{self, Color32, Pos2, Stroke, Vec2};
use std::f32::consts::PI;

pub struct AnimationsDemo {
    time: f64,
    paused: bool,
    ball_pos: Vec2,
    ball_vel: Vec2,
    spring_target: Vec2,
    spring_pos: Vec2,
    spring_vel: Vec2,
    spring_dragging: bool,
    counter: f64,
    progress: f32,
}

impl Default for AnimationsDemo {
    fn default() -> Self {
        Self {
            time: 0.0,
            paused: false,
            ball_pos: Vec2::new(100.0, 50.0),
            ball_vel: Vec2::new(120.0, 80.0),
            spring_target: Vec2::new(0.0, 0.0),
            spring_pos: Vec2::new(0.0, 0.0),
            spring_vel: Vec2::new(0.0, 0.0),
            spring_dragging: false,
            counter: 0.0,
            progress: 0.0,
        }
    }
}

impl AnimationsDemo {
    pub fn show(&mut self, ui: &mut egui::Ui, ctx: &egui::Context) {
        if !self.paused {
            ctx.request_repaint();
        }

        ui.horizontal(|ui| {
            if ui.button(if self.paused { "Resume" } else { "Pause" }).clicked() {
                self.paused = !self.paused;
            }
            if ui.button("Reset").clicked() {
                *self = Self::default();
            }
        });
        ui.separator();

        let dt = if self.paused {
            0.0
        } else {
            ctx.input(|i| i.stable_dt as f64).min(0.05)
        };
        self.time += dt;

        let cell_size = Vec2::new(280.0, 200.0);

        egui::ScrollArea::vertical().show(ui, |ui| {
            egui::Grid::new("anim_grid")
                .num_columns(3)
                .spacing(Vec2::new(12.0, 12.0))
                .show(ui, |ui| {
                    // 1. Spinning wheel
                    self.show_cell(ui, cell_size, "Spinning Wheel", |painter, rect, time| {
                        let center = rect.center();
                        let radius = 40.0;
                        let spokes = 8;
                        for i in 0..spokes {
                            let angle = (i as f32 / spokes as f32) * 2.0 * PI + time as f32 * 3.0;
                            let end = center + Vec2::new(angle.cos(), angle.sin()) * radius;
                            let alpha = ((i as f32 / spokes as f32) * 255.0) as u8;
                            painter.line_segment(
                                [center, end],
                                Stroke::new(3.0, Color32::from_rgba_premultiplied(100, 180, 255, alpha)),
                            );
                        }
                        painter.circle_stroke(center, radius, Stroke::new(2.0, Color32::from_rgb(80, 80, 80)));
                    });

                    // 2. Bouncing ball
                    {
                        let (rect, _) = ui.allocate_exact_size(cell_size, egui::Sense::hover());
                        if ui.is_rect_visible(rect) {
                            let painter = ui.painter_at(rect);
                            painter.rect_filled(rect, 4.0, Color32::from_rgb(30, 32, 40));
                            painter.text(rect.center_top() + Vec2::new(0.0, 8.0), egui::Align2::CENTER_TOP, "Bouncing Ball", egui::FontId::proportional(13.0), Color32::GRAY);

                            let bounds = rect.shrink(20.0);
                            let ball_r = 12.0;
                            self.ball_pos += self.ball_vel * dt as f32;
                            if self.ball_pos.x - ball_r < 0.0 || self.ball_pos.x + ball_r > bounds.width() {
                                self.ball_vel.x = -self.ball_vel.x;
                                self.ball_pos.x = self.ball_pos.x.clamp(ball_r, bounds.width() - ball_r);
                            }
                            if self.ball_pos.y - ball_r < 0.0 || self.ball_pos.y + ball_r > bounds.height() {
                                self.ball_vel.y = -self.ball_vel.y;
                                self.ball_pos.y = self.ball_pos.y.clamp(ball_r, bounds.height() - ball_r);
                            }
                            let pos = bounds.min + self.ball_pos;
                            painter.circle_filled(pos, ball_r, Color32::from_rgb(255, 100, 100));
                        }
                    }

                    // 3. Pulsing circle
                    self.show_cell(ui, cell_size, "Pulsing Circle", |painter, rect, time| {
                        let center = rect.center();
                        let base_r = 25.0;
                        let r = base_r + (time as f32 * 2.5).sin() * 15.0;
                        let alpha = ((time as f32 * 2.5).sin() * 0.5 + 0.5) * 255.0;
                        painter.circle_filled(
                            center,
                            r,
                            Color32::from_rgba_premultiplied(100, 200, 255, alpha as u8),
                        );
                    });

                    ui.end_row();

                    // 4. Progress bar
                    {
                        let (rect, _) = ui.allocate_exact_size(cell_size, egui::Sense::hover());
                        if ui.is_rect_visible(rect) {
                            let painter = ui.painter_at(rect);
                            painter.rect_filled(rect, 4.0, Color32::from_rgb(30, 32, 40));
                            painter.text(rect.center_top() + Vec2::new(0.0, 8.0), egui::Align2::CENTER_TOP, "Progress Bar", egui::FontId::proportional(13.0), Color32::GRAY);

                            self.progress += dt as f32 * 0.15;
                            if self.progress > 1.0 {
                                self.progress = 0.0;
                            }
                            let bar_rect = egui::Rect::from_center_size(rect.center(), Vec2::new(200.0, 20.0));
                            painter.rect_filled(bar_rect, 10.0, Color32::from_rgb(50, 50, 50));
                            let filled = egui::Rect::from_min_size(
                                bar_rect.min,
                                Vec2::new(bar_rect.width() * self.progress, bar_rect.height()),
                            );
                            painter.rect_filled(filled, 10.0, Color32::from_rgb(80, 200, 120));
                            painter.text(
                                bar_rect.center(),
                                egui::Align2::CENTER_CENTER,
                                format!("{:.0}%", self.progress * 100.0),
                                egui::FontId::proportional(12.0),
                                Color32::WHITE,
                            );
                        }
                    }

                    // 5. Color cycling
                    self.show_cell(ui, cell_size, "Color Cycling", |painter, rect, time| {
                        let center = rect.center();
                        let t = time as f32;
                        let r = ((t * 0.7).sin() * 0.5 + 0.5) * 255.0;
                        let g = ((t * 0.7 + 2.0).sin() * 0.5 + 0.5) * 255.0;
                        let b = ((t * 0.7 + 4.0).sin() * 0.5 + 0.5) * 255.0;
                        painter.circle_filled(center, 40.0, Color32::from_rgb(r as u8, g as u8, b as u8));
                    });

                    // 6. Morphing shape
                    self.show_cell(ui, cell_size, "Morphing Shape", |painter, rect, time| {
                        let center = rect.center();
                        let t = (time as f32 * 1.5).sin() * 0.5 + 0.5; // 0..1
                        let n = 40;
                        let radius = 35.0;
                        let points: Vec<Pos2> = (0..n)
                            .map(|i| {
                                let angle = (i as f32 / n as f32) * 2.0 * PI;
                                // Circle coords
                                let cx = angle.cos() * radius;
                                let cy = angle.sin() * radius;
                                // Square coords
                                let sx = angle.cos().signum() * radius * angle.cos().abs().max(angle.sin().abs()).recip() * angle.cos().abs();
                                let sy = angle.sin().signum() * radius * angle.cos().abs().max(angle.sin().abs()).recip() * angle.sin().abs();
                                let x = cx * (1.0 - t) + sx * t;
                                let y = cy * (1.0 - t) + sy * t;
                                center + Vec2::new(x, y)
                            })
                            .collect();
                        let color = Color32::from_rgb(200, 150, 255);
                        for w in points.windows(2) {
                            painter.line_segment([w[0], w[1]], Stroke::new(2.5, color));
                        }
                        if let (Some(&first), Some(&last)) = (points.first(), points.last()) {
                            painter.line_segment([last, first], Stroke::new(2.5, color));
                        }
                    });

                    ui.end_row();

                    // 7. Animated counter
                    {
                        let (rect, _) = ui.allocate_exact_size(cell_size, egui::Sense::hover());
                        if ui.is_rect_visible(rect) {
                            let painter = ui.painter_at(rect);
                            painter.rect_filled(rect, 4.0, Color32::from_rgb(30, 32, 40));
                            painter.text(rect.center_top() + Vec2::new(0.0, 8.0), egui::Align2::CENTER_TOP, "Animated Counter", egui::FontId::proportional(13.0), Color32::GRAY);

                            self.counter += dt * 47.3;
                            painter.text(
                                rect.center(),
                                egui::Align2::CENTER_CENTER,
                                format!("{:.0}", self.counter),
                                egui::FontId::monospace(36.0),
                                Color32::from_rgb(100, 255, 180),
                            );
                        }
                    }

                    // 8. Spring physics
                    {
                        let (rect, response) = ui.allocate_exact_size(cell_size, egui::Sense::click_and_drag());
                        if ui.is_rect_visible(rect) {
                            let painter = ui.painter_at(rect);
                            painter.rect_filled(rect, 4.0, Color32::from_rgb(30, 32, 40));
                            painter.text(rect.center_top() + Vec2::new(0.0, 8.0), egui::Align2::CENTER_TOP, "Spring (drag me!)", egui::FontId::proportional(13.0), Color32::GRAY);

                            if self.spring_target == Vec2::ZERO {
                                self.spring_target = Vec2::new(rect.center().x, rect.center().y);
                                self.spring_pos = self.spring_target;
                            }

                            if response.drag_started() {
                                self.spring_dragging = true;
                            }
                            if self.spring_dragging {
                                if let Some(pos) = ui.ctx().pointer_latest_pos() {
                                    self.spring_pos = Vec2::new(pos.x, pos.y);
                                }
                            }
                            if response.drag_stopped() || (!response.dragged() && self.spring_dragging) {
                                self.spring_dragging = false;
                            }

                            if !self.spring_dragging && !self.paused {
                                let stiffness = 150.0_f32;
                                let damping = 8.0_f32;
                                let diff = self.spring_target - self.spring_pos;
                                let force = diff * stiffness - self.spring_vel * damping;
                                self.spring_vel += force * dt as f32;
                                self.spring_pos += self.spring_vel * dt as f32;
                            }

                            // Draw spring line
                            let target_p = Pos2::new(self.spring_target.x, self.spring_target.y);
                            let ball_p = Pos2::new(self.spring_pos.x, self.spring_pos.y);
                            painter.line_segment([target_p, ball_p], Stroke::new(1.5, Color32::from_rgb(100, 100, 100)));
                            painter.circle_filled(target_p, 4.0, Color32::from_rgb(100, 100, 100));
                            painter.circle_filled(ball_p, 14.0, Color32::from_rgb(255, 180, 80));
                        }
                    }
                });
        });
    }

    fn show_cell(
        &self,
        ui: &mut egui::Ui,
        size: Vec2,
        title: &str,
        draw: impl FnOnce(&egui::Painter, egui::Rect, f64),
    ) {
        let (rect, _) = ui.allocate_exact_size(size, egui::Sense::hover());
        if ui.is_rect_visible(rect) {
            let painter = ui.painter_at(rect);
            painter.rect_filled(rect, 4.0, Color32::from_rgb(30, 32, 40));
            painter.text(
                rect.center_top() + Vec2::new(0.0, 8.0),
                egui::Align2::CENTER_TOP,
                title,
                egui::FontId::proportional(13.0),
                Color32::GRAY,
            );
            draw(&painter, rect, self.time);
        }
    }
}
