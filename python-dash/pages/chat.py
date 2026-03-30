import dash
from dash import html, dcc, callback, Input, Output, State
import dash_bootstrap_components as dbc
from datetime import datetime
import json
import random

dash.register_page(__name__, path="/chat", name="Chat")

BOT_RESPONSES = [
    "That's an interesting point! Let me think about that.",
    "Thanks for sharing! I appreciate your input.",
    "Could you elaborate a bit more on that?",
    "I see what you mean. Here's what I think...",
    "Great question! The answer depends on the context.",
    "That makes sense. Have you considered another approach?",
    "Absolutely! I agree with your perspective.",
    "Hmm, that's a tricky one. Let me analyze it.",
    "Wonderful observation! I hadn't thought of it that way.",
    "Sure thing! Let me help you with that.",
    "Interesting! Tell me more about your thoughts.",
    "I understand. Here are some suggestions for you.",
]


def layout():
    return html.Div([
        html.Div([
            html.H2("Chat Interface"),
            html.P("Messenger-style chat with simulated bot responses", className="text-muted"),
        ], className="page-header"),

        dbc.Row([
            dbc.Col([
                dcc.Store(id="chat-store", data=[]),
                dcc.Store(id="pending-bot-reply", data=False),

                html.Div(id="chat-display", className="chat-container", children=[
                    html.Div(
                        "Start a conversation! Type a message below.",
                        style={"color": "#666", "textAlign": "center", "marginTop": "200px"},
                    )
                ]),

                html.Div([
                    dbc.InputGroup([
                        dbc.Input(
                            id="chat-input",
                            placeholder="Type a message...",
                            type="text",
                            className="bg-dark text-white border-secondary",
                            n_submit=0,
                        ),
                        dbc.Button(
                            html.I(className="fa-solid fa-paper-plane"),
                            id="send-btn",
                            color="primary",
                            n_clicks=0,
                        ),
                        dbc.Button(
                            html.I(className="fa-solid fa-trash"),
                            id="clear-chat-btn",
                            color="danger",
                            n_clicks=0,
                        ),
                    ], className="mt-3"),
                ]),

                dcc.Interval(id="bot-reply-interval", interval=1200, n_intervals=0, disabled=True),
            ], md=8, lg=6, className="mx-auto"),
        ], justify="center"),
    ])


def render_messages(messages):
    if not messages:
        return [html.Div(
            "Start a conversation! Type a message below.",
            style={"color": "#666", "textAlign": "center", "marginTop": "200px"},
        )]

    elements = []
    for msg in messages:
        side = "sent" if msg["sender"] == "user" else "received"
        ts_class = f"chat-timestamp chat-timestamp-{side}"
        elements.append(
            html.Div([
                html.Div(msg["text"], className=f"chat-message {side}"),
                html.Div(msg["time"], className=ts_class),
            ])
        )
    return elements


@callback(
    Output("chat-store", "data", allow_duplicate=True),
    Output("chat-input", "value"),
    Output("pending-bot-reply", "data", allow_duplicate=True),
    Input("send-btn", "n_clicks"),
    Input("chat-input", "n_submit"),
    State("chat-input", "value"),
    State("chat-store", "data"),
    prevent_initial_call=True,
)
def send_message(n_clicks, n_submit, text, messages):
    if not text or not text.strip():
        return messages, "", False

    now = datetime.now().strftime("%H:%M:%S")
    messages = messages or []
    messages.append({"sender": "user", "text": text.strip(), "time": now})
    return messages, "", True


@callback(
    Output("chat-store", "data", allow_duplicate=True),
    Output("pending-bot-reply", "data", allow_duplicate=True),
    Input("bot-reply-interval", "n_intervals"),
    State("chat-store", "data"),
    State("pending-bot-reply", "data"),
    prevent_initial_call=True,
)
def bot_reply(n, messages, pending):
    if not pending:
        return dash.no_update, dash.no_update
    now = datetime.now().strftime("%H:%M:%S")
    messages = messages or []
    messages.append({
        "sender": "bot",
        "text": random.choice(BOT_RESPONSES),
        "time": now,
    })
    return messages, False


@callback(
    Output("bot-reply-interval", "disabled"),
    Input("pending-bot-reply", "data"),
)
def toggle_interval(pending):
    return not pending


@callback(
    Output("chat-display", "children"),
    Input("chat-store", "data"),
)
def update_display(messages):
    return render_messages(messages or [])


@callback(
    Output("chat-store", "data"),
    Output("pending-bot-reply", "data"),
    Input("clear-chat-btn", "n_clicks"),
    prevent_initial_call=True,
)
def clear_chat(n):
    return [], False
