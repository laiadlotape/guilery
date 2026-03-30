use egui::{self, Color32, RichText, Vec2};

#[derive(Debug, Clone)]
pub struct TreeNode {
    name: String,
    children: Vec<TreeNode>,
    expanded: bool,
    is_folder: bool,
}

impl TreeNode {
    fn folder(name: &str, children: Vec<TreeNode>) -> Self {
        Self {
            name: name.to_string(),
            children,
            expanded: false,
            is_folder: true,
        }
    }

    fn file(name: &str) -> Self {
        Self {
            name: name.to_string(),
            children: Vec::new(),
            expanded: false,
            is_folder: false,
        }
    }
}

pub struct TreeViewDemo {
    root: Vec<TreeNode>,
    selected_path: String,
    rename_target: Option<String>,
    rename_buffer: String,
    context_menu: Option<(String, egui::Pos2)>,
    new_child_name: String,
}

impl Default for TreeViewDemo {
    fn default() -> Self {
        let root = vec![
            TreeNode::folder(
                "src",
                vec![
                    TreeNode::folder(
                        "components",
                        vec![
                            TreeNode::file("header.rs"),
                            TreeNode::file("footer.rs"),
                            TreeNode::file("sidebar.rs"),
                        ],
                    ),
                    TreeNode::folder(
                        "utils",
                        vec![
                            TreeNode::file("helpers.rs"),
                            TreeNode::file("config.rs"),
                        ],
                    ),
                    TreeNode::file("main.rs"),
                    TreeNode::file("lib.rs"),
                    TreeNode::file("app.rs"),
                ],
            ),
            TreeNode::folder(
                "tests",
                vec![
                    TreeNode::file("test_main.rs"),
                    TreeNode::file("test_utils.rs"),
                    TreeNode::file("integration.rs"),
                ],
            ),
            TreeNode::folder(
                "docs",
                vec![
                    TreeNode::file("README.md"),
                    TreeNode::file("CHANGELOG.md"),
                    TreeNode::folder(
                        "api",
                        vec![
                            TreeNode::file("endpoints.md"),
                            TreeNode::file("models.md"),
                        ],
                    ),
                ],
            ),
            TreeNode::file("Cargo.toml"),
            TreeNode::file("Cargo.lock"),
            TreeNode::file(".gitignore"),
        ];

        Self {
            root,
            selected_path: String::new(),
            rename_target: None,
            rename_buffer: String::new(),
            context_menu: None,
            new_child_name: String::new(),
        }
    }
}

impl TreeViewDemo {
    pub fn show(&mut self, ui: &mut egui::Ui) {
        ui.horizontal(|ui| {
            ui.label(
                RichText::new("Selected: ")
                    .size(13.0)
                    .color(Color32::GRAY),
            );
            ui.label(
                RichText::new(if self.selected_path.is_empty() {
                    "(none)"
                } else {
                    &self.selected_path
                })
                .size(13.0)
                .color(Color32::from_rgb(130, 170, 255)),
            );
        });
        ui.separator();

        egui::ScrollArea::vertical().show(ui, |ui| {
            let mut actions: Vec<TreeAction> = Vec::new();
            let root_clone: Vec<TreeNode> = self.root.clone();
            for (i, _node) in root_clone.iter().enumerate() {
                self.show_node(ui, &mut actions, vec![i], "");
            }

            // Process actions
            for action in actions {
                match action {
                    TreeAction::Toggle(path) => {
                        if let Some(node) = self.get_node_mut(&path) {
                            node.expanded = !node.expanded;
                        }
                    }
                    TreeAction::Select(full_path) => {
                        self.selected_path = full_path;
                    }
                    TreeAction::Delete(path) => {
                        self.delete_node(&path);
                    }
                    TreeAction::AddChild(path, name) => {
                        if let Some(node) = self.get_node_mut(&path) {
                            node.children.push(TreeNode::file(&name));
                            node.expanded = true;
                        }
                    }
                    TreeAction::Rename(path, new_name) => {
                        if let Some(node) = self.get_node_mut(&path) {
                            node.name = new_name;
                        }
                    }
                }
            }
        });

        // Context menu
        if let Some((path_str, pos)) = self.context_menu.clone() {
            let mut close = false;
            egui::Area::new(egui::Id::new("tree_context_menu"))
                .fixed_pos(pos)
                .order(egui::Order::Foreground)
                .show(ui.ctx(), |ui| {
                    egui::Frame::popup(ui.style()).show(ui, |ui| {
                        ui.set_min_width(120.0);

                        ui.horizontal(|ui| {
                            ui.label("Name:");
                            ui.text_edit_singleline(&mut self.new_child_name);
                        });

                        if ui.button("Add child").clicked() && !self.new_child_name.is_empty() {
                            let child_name = self.new_child_name.clone();
                            if let Some(indices) = self.parse_path_indices(&path_str) {
                                if let Some(node) = self.get_node_mut(&indices) {
                                    node.is_folder = true;
                                    node.children.push(TreeNode::file(&child_name));
                                    node.expanded = true;
                                }
                            }
                            self.new_child_name.clear();
                            close = true;
                        }

                        if ui.button("Delete").clicked() {
                            if let Some(indices) = self.parse_path_indices(&path_str) {
                                self.delete_node(&indices);
                            }
                            close = true;
                        }

                        if ui.button("Rename").clicked() {
                            self.rename_target = Some(path_str.clone());
                            if let Some(indices) = self.parse_path_indices(&path_str) {
                                if let Some(node) = self.get_node_mut(&indices) {
                                    self.rename_buffer = node.name.clone();
                                }
                            }
                            close = true;
                        }

                        if ui.button("Cancel").clicked() {
                            close = true;
                        }
                    });
                });
            if close {
                self.context_menu = None;
            }
        }
    }

    fn show_node(
        &mut self,
        ui: &mut egui::Ui,
        actions: &mut Vec<TreeAction>,
        index_path: Vec<usize>,
        parent_path: &str,
    ) {
        let node = match self.get_node(&index_path) {
            Some(n) => n.clone(),
            None => return,
        };

        let full_path = if parent_path.is_empty() {
            node.name.clone()
        } else {
            format!("{}/{}", parent_path, node.name)
        };

        let indent = (index_path.len() - 1) as f32 * 20.0;
        let path_key = format!("{:?}", index_path);

        ui.horizontal(|ui| {
            ui.add_space(indent);

            let icon = if node.is_folder {
                if node.expanded {
                    "v "
                } else {
                    "> "
                }
            } else {
                "  "
            };

            let folder_icon = if node.is_folder {
                if node.expanded {
                    "[=]"
                } else {
                    "[+]"
                }
            } else {
                " # "
            };

            let icon_color = if node.is_folder {
                Color32::from_rgb(220, 200, 80)
            } else {
                Color32::from_rgb(150, 150, 150)
            };

            // Handle renaming
            if self.rename_target.as_deref() == Some(&path_key) {
                ui.label(RichText::new(icon).monospace().color(Color32::GRAY));
                ui.label(RichText::new(folder_icon).monospace().color(icon_color));
                let resp = ui.text_edit_singleline(&mut self.rename_buffer);
                if resp.lost_focus() || ui.input(|i| i.key_pressed(egui::Key::Enter)) {
                    if !self.rename_buffer.is_empty() {
                        actions.push(TreeAction::Rename(
                            index_path.clone(),
                            self.rename_buffer.clone(),
                        ));
                    }
                    self.rename_target = None;
                }
                return;
            }

            let text_color = if self.selected_path == full_path {
                Color32::from_rgb(130, 200, 255)
            } else {
                Color32::WHITE
            };

            let resp = ui.selectable_label(
                self.selected_path == full_path,
                RichText::new(format!("{}{} {}", icon, folder_icon, node.name))
                    .size(14.0)
                    .color(text_color)
                    .monospace(),
            );

            if resp.clicked() {
                actions.push(TreeAction::Select(full_path.clone()));
                if node.is_folder {
                    actions.push(TreeAction::Toggle(index_path.clone()));
                }
            }

            if resp.secondary_clicked() {
                let pos = resp.rect.right_top() + Vec2::new(4.0, 0.0);
                self.context_menu = Some((path_key.clone(), egui::Pos2::new(pos.x, pos.y)));
            }
        });

        // Children
        if node.is_folder && node.expanded {
            for i in 0..node.children.len() {
                let mut child_path = index_path.clone();
                child_path.push(i);
                self.show_node(ui, actions, child_path, &full_path);
            }
        }
    }

    fn get_node(&self, path: &[usize]) -> Option<&TreeNode> {
        if path.is_empty() {
            return None;
        }
        let mut current = self.root.get(path[0])?;
        for &idx in &path[1..] {
            current = current.children.get(idx)?;
        }
        Some(current)
    }

    fn get_node_mut(&mut self, path: &[usize]) -> Option<&mut TreeNode> {
        if path.is_empty() {
            return None;
        }
        let mut current = self.root.get_mut(path[0])?;
        for &idx in &path[1..] {
            current = current.children.get_mut(idx)?;
        }
        Some(current)
    }

    fn delete_node(&mut self, path: &[usize]) {
        if path.is_empty() {
            return;
        }
        if path.len() == 1 {
            if path[0] < self.root.len() {
                self.root.remove(path[0]);
            }
        } else {
            let parent_path = &path[..path.len() - 1];
            let child_idx = path[path.len() - 1];
            if let Some(parent) = self.get_node_mut(parent_path) {
                if child_idx < parent.children.len() {
                    parent.children.remove(child_idx);
                }
            }
        }
    }

    fn parse_path_indices(&self, s: &str) -> Option<Vec<usize>> {
        // Parse "[0, 1, 2]" format
        let trimmed = s.trim_start_matches('[').trim_end_matches(']');
        let indices: Result<Vec<usize>, _> = trimmed.split(',').map(|p| p.trim().parse()).collect();
        indices.ok()
    }
}

#[allow(dead_code)]
enum TreeAction {
    Toggle(Vec<usize>),
    Select(String),
    Delete(Vec<usize>),
    AddChild(Vec<usize>, String),
    Rename(Vec<usize>, String),
}
