use egui::{self, Color32, Pos2, Rect, Stroke, Vec2};

#[derive(Debug, Clone, PartialEq)]
pub enum PortType {
    Input,
    Output,
    Bidirectional,
}

#[derive(Debug, Clone)]
pub struct Port {
    pub name: String,
    #[allow(dead_code)]
    pub port_type: PortType,
    pub color: Color32,
}

#[derive(Debug, Clone, PartialEq)]
pub enum NodeKind {
    Input,
    Output,
    Process,
    Bidirectional,
}

impl NodeKind {
    fn color(&self) -> Color32 {
        match self {
            NodeKind::Input => Color32::from_rgb(80, 200, 80),
            NodeKind::Output => Color32::from_rgb(200, 80, 80),
            NodeKind::Process => Color32::from_rgb(80, 130, 220),
            NodeKind::Bidirectional => Color32::from_rgb(180, 80, 220),
        }
    }

    fn default_ports(&self) -> (Vec<Port>, Vec<Port>) {
        match self {
            NodeKind::Input => (
                vec![],
                vec![Port {
                    name: "Out".into(),
                    port_type: PortType::Output,
                    color: Color32::from_rgb(80, 200, 80),
                }],
            ),
            NodeKind::Output => (
                vec![Port {
                    name: "In".into(),
                    port_type: PortType::Input,
                    color: Color32::from_rgb(200, 80, 80),
                }],
                vec![],
            ),
            NodeKind::Process => (
                vec![
                    Port {
                        name: "In A".into(),
                        port_type: PortType::Input,
                        color: Color32::from_rgb(100, 180, 255),
                    },
                    Port {
                        name: "In B".into(),
                        port_type: PortType::Input,
                        color: Color32::from_rgb(100, 180, 255),
                    },
                ],
                vec![Port {
                    name: "Out".into(),
                    port_type: PortType::Output,
                    color: Color32::from_rgb(255, 200, 100),
                }],
            ),
            NodeKind::Bidirectional => (
                vec![Port {
                    name: "IO".into(),
                    port_type: PortType::Bidirectional,
                    color: Color32::from_rgb(180, 80, 220),
                }],
                vec![Port {
                    name: "IO".into(),
                    port_type: PortType::Bidirectional,
                    color: Color32::from_rgb(180, 80, 220),
                }],
            ),
        }
    }
}

#[derive(Debug, Clone)]
pub struct Node {
    pub id: usize,
    pub title: String,
    pub kind: NodeKind,
    pub position: Pos2,
    pub inputs: Vec<Port>,
    pub outputs: Vec<Port>,
}

#[derive(Debug, Clone)]
pub struct Connection {
    pub from_node: usize,
    pub from_port: usize,
    pub to_node: usize,
    pub to_port: usize,
}

#[derive(Debug, Clone, PartialEq)]
enum DragState {
    None,
    DraggingNode(usize),
    DraggingConnection {
        from_node: usize,
        from_port: usize,
        is_output: bool,
    },
}

pub struct NodeEditorDemo {
    nodes: Vec<Node>,
    connections: Vec<Connection>,
    next_id: usize,
    drag_state: DragState,
    context_menu_pos: Option<Pos2>,
    scroll_offset: Vec2,
}

impl Default for NodeEditorDemo {
    fn default() -> Self {
        let mut editor = Self {
            nodes: Vec::new(),
            connections: Vec::new(),
            next_id: 0,
            drag_state: DragState::None,
            context_menu_pos: None,
            scroll_offset: Vec2::ZERO,
        };
        editor.add_node("Source".into(), NodeKind::Input, Pos2::new(50.0, 100.0));
        editor.add_node("Transform".into(), NodeKind::Process, Pos2::new(300.0, 80.0));
        editor.add_node("Sink".into(), NodeKind::Output, Pos2::new(550.0, 100.0));
        editor.connections.push(Connection {
            from_node: 0,
            from_port: 0,
            to_node: 1,
            to_port: 0,
        });
        editor.connections.push(Connection {
            from_node: 1,
            from_port: 0,
            to_node: 2,
            to_port: 0,
        });
        editor
    }
}

impl NodeEditorDemo {
    fn add_node(&mut self, title: String, kind: NodeKind, position: Pos2) {
        let (inputs, outputs) = kind.default_ports();
        self.nodes.push(Node {
            id: self.next_id,
            title,
            kind,
            position,
            inputs,
            outputs,
        });
        self.next_id += 1;
    }

    const NODE_WIDTH: f32 = 160.0;
    const PORT_RADIUS: f32 = 6.0;
    const HEADER_HEIGHT: f32 = 28.0;
    const PORT_SPACING: f32 = 22.0;

    fn node_height(node: &Node) -> f32 {
        let ports = node.inputs.len().max(node.outputs.len()).max(1);
        Self::HEADER_HEIGHT + ports as f32 * Self::PORT_SPACING + 10.0
    }

    fn node_rect(node: &Node) -> Rect {
        let h = Self::node_height(node);
        Rect::from_min_size(node.position, Vec2::new(Self::NODE_WIDTH, h))
    }

    fn input_port_pos(node: &Node, idx: usize) -> Pos2 {
        Pos2::new(
            node.position.x,
            node.position.y + Self::HEADER_HEIGHT + idx as f32 * Self::PORT_SPACING + Self::PORT_SPACING * 0.5,
        )
    }

    fn output_port_pos(node: &Node, idx: usize) -> Pos2 {
        Pos2::new(
            node.position.x + Self::NODE_WIDTH,
            node.position.y + Self::HEADER_HEIGHT + idx as f32 * Self::PORT_SPACING + Self::PORT_SPACING * 0.5,
        )
    }

    pub fn show(&mut self, ui: &mut egui::Ui) {
        ui.horizontal(|ui| {
            ui.label("Right-click canvas to add nodes. Drag ports to connect. Click port circles.");
        });
        ui.separator();

        let (response, painter) = ui.allocate_painter(ui.available_size(), egui::Sense::click_and_drag());
        let canvas_rect = response.rect;
        let origin = canvas_rect.min.to_vec2() + self.scroll_offset;

        // Background grid
        let grid_spacing = 30.0;
        let grid_color = Color32::from_rgba_premultiplied(60, 60, 60, 40);
        let min_x = canvas_rect.min.x;
        let max_x = canvas_rect.max.x;
        let min_y = canvas_rect.min.y;
        let max_y = canvas_rect.max.y;
        let mut x = min_x + (self.scroll_offset.x % grid_spacing);
        while x < max_x {
            painter.line_segment([Pos2::new(x, min_y), Pos2::new(x, max_y)], Stroke::new(1.0, grid_color));
            x += grid_spacing;
        }
        let mut y = min_y + (self.scroll_offset.y % grid_spacing);
        while y < max_y {
            painter.line_segment([Pos2::new(min_x, y), Pos2::new(max_x, y)], Stroke::new(1.0, grid_color));
            y += grid_spacing;
        }

        // Draw connections
        for conn in &self.connections {
            let from_node = self.nodes.iter().find(|n| n.id == conn.from_node);
            let to_node = self.nodes.iter().find(|n| n.id == conn.to_node);
            if let (Some(from), Some(to)) = (from_node, to_node) {
                let start = Self::output_port_pos(from, conn.from_port) + origin;
                let end = Self::input_port_pos(to, conn.to_port) + origin;
                let dx = (end.x - start.x).abs() * 0.5;
                let ctrl1 = Pos2::new(start.x + dx, start.y);
                let ctrl2 = Pos2::new(end.x - dx, end.y);
                let points: Vec<Pos2> = (0..=30)
                    .map(|i| {
                        let t = i as f32 / 30.0;
                        let inv = 1.0 - t;
                        Pos2::new(
                            inv * inv * inv * start.x
                                + 3.0 * inv * inv * t * ctrl1.x
                                + 3.0 * inv * t * t * ctrl2.x
                                + t * t * t * end.x,
                            inv * inv * inv * start.y
                                + 3.0 * inv * inv * t * ctrl1.y
                                + 3.0 * inv * t * t * ctrl2.y
                                + t * t * t * end.y,
                        )
                    })
                    .collect();
                for w in points.windows(2) {
                    painter.line_segment(
                        [w[0], w[1]],
                        Stroke::new(2.5, Color32::from_rgb(200, 200, 100)),
                    );
                }
            }
        }

        // Draw in-progress connection
        if let DragState::DraggingConnection {
            from_node,
            from_port,
            is_output,
        } = &self.drag_state
        {
            if let Some(node) = self.nodes.iter().find(|n| n.id == *from_node) {
                let start = if *is_output {
                    Self::output_port_pos(node, *from_port) + origin
                } else {
                    Self::input_port_pos(node, *from_port) + origin
                };
                if let Some(mouse) = ui.ctx().pointer_latest_pos() {
                    painter.line_segment(
                        [start, mouse],
                        Stroke::new(2.0, Color32::from_rgb(255, 255, 100)),
                    );
                }
            }
        }

        // Draw nodes
        let pointer = ui.ctx().pointer_latest_pos();
        let mut hovered_port: Option<(usize, usize, bool)> = None;

        for node in &self.nodes {
            let rect = Self::node_rect(node).translate(origin);
            let clipped = canvas_rect.intersects(rect);
            if !clipped {
                continue;
            }

            // Node body
            painter.rect_filled(rect, 6.0, Color32::from_rgb(40, 42, 54));
            painter.rect_stroke(rect, 6.0, Stroke::new(2.0, node.kind.color()), egui::StrokeKind::Outside);

            // Header
            let header = Rect::from_min_size(rect.min, Vec2::new(Self::NODE_WIDTH, Self::HEADER_HEIGHT));
            painter.rect_filled(
                header,
                egui::CornerRadius {
                    nw: 6,
                    ne: 6,
                    sw: 0,
                    se: 0,
                },
                node.kind.color().gamma_multiply(0.3),
            );
            painter.text(
                header.center(),
                egui::Align2::CENTER_CENTER,
                &node.title,
                egui::FontId::proportional(14.0),
                Color32::WHITE,
            );

            // Input ports
            for (i, port) in node.inputs.iter().enumerate() {
                let pos = Self::input_port_pos(node, i) + origin;
                let hovered = pointer.map_or(false, |p| p.distance(pos) < Self::PORT_RADIUS + 4.0);
                let r = if hovered {
                    Self::PORT_RADIUS + 2.0
                } else {
                    Self::PORT_RADIUS
                };
                painter.circle_filled(pos, r, port.color);
                painter.text(
                    pos + Vec2::new(12.0, 0.0),
                    egui::Align2::LEFT_CENTER,
                    &port.name,
                    egui::FontId::proportional(11.0),
                    Color32::LIGHT_GRAY,
                );
                if hovered {
                    hovered_port = Some((node.id, i, false));
                }
            }

            // Output ports
            for (i, port) in node.outputs.iter().enumerate() {
                let pos = Self::output_port_pos(node, i) + origin;
                let hovered = pointer.map_or(false, |p| p.distance(pos) < Self::PORT_RADIUS + 4.0);
                let r = if hovered {
                    Self::PORT_RADIUS + 2.0
                } else {
                    Self::PORT_RADIUS
                };
                painter.circle_filled(pos, r, port.color);
                painter.text(
                    pos + Vec2::new(-12.0, 0.0),
                    egui::Align2::RIGHT_CENTER,
                    &port.name,
                    egui::FontId::proportional(11.0),
                    Color32::LIGHT_GRAY,
                );
                if hovered {
                    hovered_port = Some((node.id, i, true));
                }
            }
        }

        // Handle interactions
        let primary_pressed = response.drag_started_by(egui::PointerButton::Primary);
        let primary_released = ui.input(|i| i.pointer.any_released());

        if primary_pressed {
            if let Some((node_id, port_idx, is_output)) = hovered_port {
                self.drag_state = DragState::DraggingConnection {
                    from_node: node_id,
                    from_port: port_idx,
                    is_output,
                };
            } else if let Some(mouse) = pointer {
                // Check if clicking on a node body for dragging
                let local = mouse - origin;
                let mut clicked_node = None;
                for node in self.nodes.iter().rev() {
                    let rect = Self::node_rect(node);
                    if rect.contains(Pos2::new(local.x, local.y)) {
                        clicked_node = Some(node.id);
                        break;
                    }
                }
                if let Some(id) = clicked_node {
                    self.drag_state = DragState::DraggingNode(id);
                }
            }
        }

        if let DragState::DraggingNode(id) = self.drag_state {
            if response.dragged_by(egui::PointerButton::Primary) {
                if let Some(node) = self.nodes.iter_mut().find(|n| n.id == id) {
                    node.position += response.drag_delta();
                }
            }
        }

        if primary_released {
            if let DragState::DraggingConnection {
                from_node,
                from_port,
                is_output,
            } = self.drag_state.clone()
            {
                if let Some((target_node, target_port, target_is_output)) = hovered_port {
                    if from_node != target_node && is_output != target_is_output {
                        let (out_node, out_port, in_node, in_port) = if is_output {
                            (from_node, from_port, target_node, target_port)
                        } else {
                            (target_node, target_port, from_node, from_port)
                        };
                        let already_exists = self.connections.iter().any(|c| {
                            c.from_node == out_node
                                && c.from_port == out_port
                                && c.to_node == in_node
                                && c.to_port == in_port
                        });
                        if !already_exists {
                            self.connections.push(Connection {
                                from_node: out_node,
                                from_port: out_port,
                                to_node: in_node,
                                to_port: in_port,
                            });
                        }
                    }
                }
            }
            self.drag_state = DragState::None;
        }

        // Middle mouse drag to pan
        if response.dragged_by(egui::PointerButton::Middle) {
            self.scroll_offset += response.drag_delta();
        }

        // Right click context menu
        if response.secondary_clicked() {
            self.context_menu_pos = pointer.map(|p| p - origin);
        }

        if self.context_menu_pos.is_some() {
            let mut close_menu = false;
            let menu_pos = self.context_menu_pos.unwrap();
            egui::Area::new(egui::Id::new("node_context_menu"))
                .fixed_pos(menu_pos + origin)
                .order(egui::Order::Foreground)
                .show(ui.ctx(), |ui| {
                    egui::Frame::popup(ui.style()).show(ui, |ui| {
                        ui.set_min_width(140.0);
                        ui.label("Add Node");
                        ui.separator();
                        if ui.button("Input Node").clicked() {
                            self.add_node("Input".into(), NodeKind::Input, menu_pos);
                            close_menu = true;
                        }
                        if ui.button("Process Node").clicked() {
                            self.add_node("Process".into(), NodeKind::Process, menu_pos);
                            close_menu = true;
                        }
                        if ui.button("Output Node").clicked() {
                            self.add_node("Output".into(), NodeKind::Output, menu_pos);
                            close_menu = true;
                        }
                        if ui.button("Bidirectional Node").clicked() {
                            self.add_node("BiDir".into(), NodeKind::Bidirectional, menu_pos);
                            close_menu = true;
                        }
                        ui.separator();
                        if ui.button("Cancel").clicked() {
                            close_menu = true;
                        }
                    });
                });
            if close_menu {
                self.context_menu_pos = None;
            }
        }

        // Delete selected node on Delete key
        ui.input(|i| {
            if i.key_pressed(egui::Key::Delete) || i.key_pressed(egui::Key::Backspace) {
                if let Some(mouse) = i.pointer.latest_pos() {
                    let local = mouse - origin;
                    let mut to_delete = None;
                    for node in self.nodes.iter().rev() {
                        if Self::node_rect(node).contains(Pos2::new(local.x, local.y)) {
                            to_delete = Some(node.id);
                            break;
                        }
                    }
                    if let Some(id) = to_delete {
                        self.nodes.retain(|n| n.id != id);
                        self.connections
                            .retain(|c| c.from_node != id && c.to_node != id);
                    }
                }
            }
        });
    }
}
