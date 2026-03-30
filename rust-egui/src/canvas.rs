use egui::{self, Color32, Pos2, Stroke};

#[derive(Debug, Clone, PartialEq)]
enum Tool {
    Freehand,
    Line,
    Rectangle,
    Circle,
    Eraser,
}

#[derive(Debug, Clone)]
enum Shape {
    Freehand {
        points: Vec<Pos2>,
        color: Color32,
        width: f32,
    },
    Line {
        start: Pos2,
        end: Pos2,
        color: Color32,
        width: f32,
    },
    Rect {
        min: Pos2,
        max: Pos2,
        color: Color32,
        width: f32,
    },
    Circle {
        center: Pos2,
        radius: f32,
        color: Color32,
        width: f32,
    },
    Erase {
        points: Vec<Pos2>,
        width: f32,
    },
}

pub struct CanvasDemo {
    shapes: Vec<Shape>,
    undo_stack: Vec<Vec<Shape>>,
    current_tool: Tool,
    stroke_color: [f32; 3],
    stroke_width: f32,
    drawing: bool,
    drag_start: Option<Pos2>,
    current_freehand: Vec<Pos2>,
}

impl Default for CanvasDemo {
    fn default() -> Self {
        Self {
            shapes: Vec::new(),
            undo_stack: Vec::new(),
            current_tool: Tool::Freehand,
            stroke_color: [0.4, 0.7, 1.0],
            stroke_width: 3.0,
            drawing: false,
            drag_start: None,
            current_freehand: Vec::new(),
        }
    }
}

impl CanvasDemo {
    fn color32(&self) -> Color32 {
        Color32::from_rgb(
            (self.stroke_color[0] * 255.0) as u8,
            (self.stroke_color[1] * 255.0) as u8,
            (self.stroke_color[2] * 255.0) as u8,
        )
    }

    pub fn show(&mut self, ui: &mut egui::Ui) {
        // Toolbar
        ui.horizontal(|ui| {
            ui.label("Tool:");
            ui.selectable_value(&mut self.current_tool, Tool::Freehand, "Freehand");
            ui.selectable_value(&mut self.current_tool, Tool::Line, "Line");
            ui.selectable_value(&mut self.current_tool, Tool::Rectangle, "Rectangle");
            ui.selectable_value(&mut self.current_tool, Tool::Circle, "Circle");
            ui.selectable_value(&mut self.current_tool, Tool::Eraser, "Eraser");
            ui.separator();
            ui.label("Color:");
            ui.color_edit_button_rgb(&mut self.stroke_color);
            ui.separator();
            ui.label("Width:");
            ui.add(egui::Slider::new(&mut self.stroke_width, 1.0..=20.0));
            ui.separator();
            if ui.button("Undo").clicked() && !self.shapes.is_empty() {
                let removed = self.shapes.pop().unwrap();
                self.undo_stack.push(vec![removed]);
            }
            if ui.button("Clear").clicked() {
                self.undo_stack.push(self.shapes.clone());
                self.shapes.clear();
            }
        });
        ui.separator();

        // Canvas
        let (response, painter) =
            ui.allocate_painter(ui.available_size(), egui::Sense::click_and_drag());
        let canvas_rect = response.rect;

        // White background
        painter.rect_filled(canvas_rect, 0.0, Color32::from_rgb(20, 22, 28));
        painter.rect_stroke(canvas_rect, 0.0, Stroke::new(1.0, Color32::from_rgb(60, 60, 60)), egui::StrokeKind::Outside);

        // Draw existing shapes
        for shape in &self.shapes {
            self.draw_shape(&painter, shape);
        }

        // Handle drawing
        let pointer = ui.ctx().pointer_latest_pos();

        if response.drag_started_by(egui::PointerButton::Primary) {
            if let Some(pos) = pointer {
                if canvas_rect.contains(pos) {
                    self.drawing = true;
                    self.drag_start = Some(pos);
                    self.current_freehand.clear();
                    self.current_freehand.push(pos);
                }
            }
        }

        if self.drawing && response.dragged_by(egui::PointerButton::Primary) {
            if let Some(pos) = pointer {
                match self.current_tool {
                    Tool::Freehand | Tool::Eraser => {
                        self.current_freehand.push(pos);
                        // Draw in-progress freehand
                        let shape = if self.current_tool == Tool::Eraser {
                            Shape::Erase {
                                points: self.current_freehand.clone(),
                                width: self.stroke_width * 3.0,
                            }
                        } else {
                            Shape::Freehand {
                                points: self.current_freehand.clone(),
                                color: self.color32(),
                                width: self.stroke_width,
                            }
                        };
                        self.draw_shape(&painter, &shape);
                    }
                    Tool::Line => {
                        if let Some(start) = self.drag_start {
                            let s = Shape::Line {
                                start,
                                end: pos,
                                color: self.color32(),
                                width: self.stroke_width,
                            };
                            self.draw_shape(&painter, &s);
                        }
                    }
                    Tool::Rectangle => {
                        if let Some(start) = self.drag_start {
                            let s = Shape::Rect {
                                min: Pos2::new(start.x.min(pos.x), start.y.min(pos.y)),
                                max: Pos2::new(start.x.max(pos.x), start.y.max(pos.y)),
                                color: self.color32(),
                                width: self.stroke_width,
                            };
                            self.draw_shape(&painter, &s);
                        }
                    }
                    Tool::Circle => {
                        if let Some(start) = self.drag_start {
                            let r = start.distance(pos);
                            let s = Shape::Circle {
                                center: start,
                                radius: r,
                                color: self.color32(),
                                width: self.stroke_width,
                            };
                            self.draw_shape(&painter, &s);
                        }
                    }
                }
            }
        }

        if self.drawing && ui.input(|i| i.pointer.any_released()) {
            self.drawing = false;
            if let Some(pos) = pointer {
                let shape = match self.current_tool {
                    Tool::Freehand => Shape::Freehand {
                        points: self.current_freehand.clone(),
                        color: self.color32(),
                        width: self.stroke_width,
                    },
                    Tool::Eraser => Shape::Erase {
                        points: self.current_freehand.clone(),
                        width: self.stroke_width * 3.0,
                    },
                    Tool::Line => {
                        if let Some(start) = self.drag_start {
                            Shape::Line {
                                start,
                                end: pos,
                                color: self.color32(),
                                width: self.stroke_width,
                            }
                        } else {
                            return;
                        }
                    }
                    Tool::Rectangle => {
                        if let Some(start) = self.drag_start {
                            Shape::Rect {
                                min: Pos2::new(start.x.min(pos.x), start.y.min(pos.y)),
                                max: Pos2::new(start.x.max(pos.x), start.y.max(pos.y)),
                                color: self.color32(),
                                width: self.stroke_width,
                            }
                        } else {
                            return;
                        }
                    }
                    Tool::Circle => {
                        if let Some(start) = self.drag_start {
                            Shape::Circle {
                                center: start,
                                radius: start.distance(pos),
                                color: self.color32(),
                                width: self.stroke_width,
                            }
                        } else {
                            return;
                        }
                    }
                };
                self.shapes.push(shape);
            }
            self.drag_start = None;
            self.current_freehand.clear();
        }
    }

    fn draw_shape(&self, painter: &egui::Painter, shape: &Shape) {
        match shape {
            Shape::Freehand {
                points,
                color,
                width,
            } => {
                for w in points.windows(2) {
                    painter.line_segment([w[0], w[1]], Stroke::new(*width, *color));
                }
            }
            Shape::Line {
                start,
                end,
                color,
                width,
            } => {
                painter.line_segment([*start, *end], Stroke::new(*width, *color));
            }
            Shape::Rect {
                min,
                max,
                color,
                width,
            } => {
                let rect = egui::Rect::from_min_max(*min, *max);
                painter.rect_stroke(rect, 0.0, Stroke::new(*width, *color), egui::StrokeKind::Outside);
            }
            Shape::Circle {
                center,
                radius,
                color,
                width,
            } => {
                painter.circle_stroke(*center, *radius, Stroke::new(*width, *color));
            }
            Shape::Erase { points, width } => {
                let bg = Color32::from_rgb(20, 22, 28);
                for w in points.windows(2) {
                    painter.line_segment([w[0], w[1]], Stroke::new(*width, bg));
                }
            }
        }
    }
}
