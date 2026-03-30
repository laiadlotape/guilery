use egui::{self, Color32, RichText, Vec2};

use crate::animations::AnimationsDemo;
use crate::canvas::CanvasDemo;
use crate::charts::ChartsDemo;
use crate::chat::ChatDemo;
use crate::dashboard::DashboardDemo;
use crate::data_table::DataTableDemo;
use crate::kanban::KanbanDemo;
use crate::node_editor::NodeEditorDemo;
use crate::theme_customizer::ThemeCustomizerDemo;
use crate::tree_view::TreeViewDemo;

#[derive(Debug, Clone, PartialEq)]
pub enum View {
    Gallery,
    NodeEditor,
    Charts,
    Chat,
    Animations,
    Canvas,
    Kanban,
    TreeView,
    DataTable,
    Dashboard,
    ThemeCustomizer,
}

pub struct GalleryApp {
    current_view: View,
    node_editor: NodeEditorDemo,
    charts: ChartsDemo,
    chat: ChatDemo,
    animations: AnimationsDemo,
    canvas: CanvasDemo,
    kanban: KanbanDemo,
    tree_view: TreeViewDemo,
    data_table: DataTableDemo,
    dashboard: DashboardDemo,
    theme_customizer: ThemeCustomizerDemo,
}

impl Default for GalleryApp {
    fn default() -> Self {
        Self {
            current_view: View::Gallery,
            node_editor: NodeEditorDemo::default(),
            charts: ChartsDemo::default(),
            chat: ChatDemo::default(),
            animations: AnimationsDemo::default(),
            canvas: CanvasDemo::default(),
            kanban: KanbanDemo::default(),
            tree_view: TreeViewDemo::default(),
            data_table: DataTableDemo::default(),
            dashboard: DashboardDemo::default(),
            theme_customizer: ThemeCustomizerDemo::default(),
        }
    }
}

struct GalleryItem {
    title: &'static str,
    description: &'static str,
    color: Color32,
    view: View,
}

impl eframe::App for GalleryApp {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        match self.current_view {
            View::Gallery => self.show_gallery(ctx),
            _ => self.show_demo(ctx),
        }
    }
}

impl GalleryApp {
    fn show_gallery(&mut self, ctx: &egui::Context) {
        egui::CentralPanel::default().show(ctx, |ui| {
            ui.vertical_centered(|ui| {
                ui.add_space(20.0);
                ui.heading(
                    RichText::new("GUI Gallery")
                        .size(36.0)
                        .color(Color32::from_rgb(130, 170, 255)),
                );
                ui.label(
                    RichText::new("An interactive showcase of egui features")
                        .size(16.0)
                        .color(Color32::GRAY),
                );
                ui.add_space(20.0);
            });

            let items = vec![
                GalleryItem {
                    title: "Node Editor",
                    description: "Drag nodes, connect ports with bezier curves, context menus",
                    color: Color32::from_rgb(100, 200, 100),
                    view: View::NodeEditor,
                },
                GalleryItem {
                    title: "Charts",
                    description: "Line, bar, scatter, and area charts with egui_plot",
                    color: Color32::from_rgb(100, 150, 255),
                    view: View::Charts,
                },
                GalleryItem {
                    title: "Chat",
                    description: "Chat interface with simulated bot responses",
                    color: Color32::from_rgb(255, 180, 100),
                    view: View::Chat,
                },
                GalleryItem {
                    title: "Animations",
                    description: "Spinning, bouncing, pulsing, morphing animations",
                    color: Color32::from_rgb(255, 100, 150),
                    view: View::Animations,
                },
                GalleryItem {
                    title: "Canvas",
                    description: "Drawing canvas with freehand, shapes, colors, undo",
                    color: Color32::from_rgb(200, 100, 255),
                    view: View::Canvas,
                },
                GalleryItem {
                    title: "Kanban Board",
                    description: "Task management with draggable cards and priorities",
                    color: Color32::from_rgb(100, 220, 200),
                    view: View::Kanban,
                },
                GalleryItem {
                    title: "Tree View",
                    description: "Expandable file-system tree with context menus",
                    color: Color32::from_rgb(200, 200, 100),
                    view: View::TreeView,
                },
                GalleryItem {
                    title: "Data Table",
                    description: "Sortable, filterable, paginated table with 50+ rows",
                    color: Color32::from_rgb(150, 255, 150),
                    view: View::DataTable,
                },
                GalleryItem {
                    title: "Dashboard",
                    description: "KPI cards, live charts, activity log",
                    color: Color32::from_rgb(255, 150, 50),
                    view: View::Dashboard,
                },
                GalleryItem {
                    title: "Theme Customizer",
                    description: "Customize colors, fonts, spacing with presets",
                    color: Color32::from_rgb(200, 150, 255),
                    view: View::ThemeCustomizer,
                },
            ];

            egui::ScrollArea::vertical().show(ui, |ui| {
                let available_width = ui.available_width();
                let card_width = 280.0_f32;
                let cols = ((available_width / (card_width + 16.0)) as usize).max(1);

                egui::Grid::new("gallery_grid")
                    .num_columns(cols)
                    .spacing(Vec2::new(16.0, 16.0))
                    .show(ui, |ui| {
                        for (i, item) in items.iter().enumerate() {
                            if i > 0 && i % cols == 0 {
                                ui.end_row();
                            }

                            let (rect, response) = ui.allocate_exact_size(
                                Vec2::new(card_width, 120.0),
                                egui::Sense::click(),
                            );

                            if ui.is_rect_visible(rect) {
                                let bg = if response.hovered() {
                                    Color32::from_rgb(50, 55, 65)
                                } else {
                                    Color32::from_rgb(35, 38, 48)
                                };
                                ui.painter()
                                    .rect_filled(rect, 8.0, bg);
                                ui.painter().rect_stroke(
                                    rect,
                                    8.0,
                                    egui::Stroke::new(2.0, item.color),
                                    egui::StrokeKind::Outside,
                                );

                                let text_pos = rect.min + Vec2::new(16.0, 16.0);
                                ui.painter().text(
                                    text_pos,
                                    egui::Align2::LEFT_TOP,
                                    item.title,
                                    egui::FontId::proportional(20.0),
                                    item.color,
                                );

                                let desc_pos = rect.min + Vec2::new(16.0, 48.0);
                                ui.painter().text(
                                    desc_pos,
                                    egui::Align2::LEFT_TOP,
                                    item.description,
                                    egui::FontId::proportional(13.0),
                                    Color32::from_rgb(180, 180, 180),
                                );
                            }

                            if response.clicked() {
                                self.current_view = item.view.clone();
                            }
                        }
                    });
            });
        });
    }

    fn show_demo(&mut self, ctx: &egui::Context) {
        egui::TopBottomPanel::top("top_bar").show(ctx, |ui| {
            ui.horizontal(|ui| {
                if ui
                    .button(RichText::new("<< Back to Gallery").size(14.0))
                    .clicked()
                {
                    self.current_view = View::Gallery;
                }
                ui.separator();
                let title = match self.current_view {
                    View::NodeEditor => "Node Editor",
                    View::Charts => "Charts",
                    View::Chat => "Chat",
                    View::Animations => "Animations",
                    View::Canvas => "Canvas",
                    View::Kanban => "Kanban Board",
                    View::TreeView => "Tree View",
                    View::DataTable => "Data Table",
                    View::Dashboard => "Dashboard",
                    View::ThemeCustomizer => "Theme Customizer",
                    View::Gallery => "Gallery",
                };
                ui.label(
                    RichText::new(title)
                        .size(18.0)
                        .color(Color32::from_rgb(130, 170, 255)),
                );
            });
        });

        egui::CentralPanel::default().show(ctx, |ui| match self.current_view {
            View::NodeEditor => self.node_editor.show(ui),
            View::Charts => self.charts.show(ui),
            View::Chat => self.chat.show(ui),
            View::Animations => self.animations.show(ui, ctx),
            View::Canvas => self.canvas.show(ui),
            View::Kanban => self.kanban.show(ui),
            View::TreeView => self.tree_view.show(ui),
            View::DataTable => self.data_table.show(ui),
            View::Dashboard => self.dashboard.show(ui, ctx),
            View::ThemeCustomizer => self.theme_customizer.show(ui, ctx),
            View::Gallery => {}
        });
    }
}
