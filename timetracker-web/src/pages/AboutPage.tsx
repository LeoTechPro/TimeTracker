import { Code2, ExternalLink, Heart, Send } from "lucide-react";
import packageInfo from "../../package.json";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const linkClassName =
    "inline-flex min-h-10 max-w-full items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function AboutPage() {
    return (
        <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
            <header className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                    TimeTracker
                </p>
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">О приложении</h1>
            </header>

            <Card className="overflow-hidden border-border/70 shadow-sm">
                <CardHeader className="border-b border-border/60 bg-muted/30 px-5 py-5 sm:px-6">
                    <CardTitle className="text-xl">TimeTracker</CardTitle>
                    <CardDescription>Версия {packageInfo.version} · Windows</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 px-5 py-5 sm:px-6">
                    <p className="text-sm text-muted-foreground">
                        TimeTracker помогает учитывать время, проведённое в приложениях и на сайтах.
                        Это проект с открытым исходным кодом, распространяемый по лицензии GPL-3.0.
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <a
                            className={linkClassName}
                            href="https://github.com/sergiuscain/TimeTracker"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <Code2 className="h-4 w-4" />
                            Репозиторий на GitHub
                            <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <a
                            className={linkClassName}
                            href="https://t.me/Sergiuscain_Dev"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <Send className="h-4 w-4" />
                            Telegram-канал автора
                            <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                    </div>
                </CardContent>
            </Card>

            <Card className="overflow-hidden border-border/70 shadow-sm">
                <CardHeader className="border-b border-border/60 bg-muted/30 px-5 py-5 sm:px-6">
                    <CardTitle className="text-lg">Связаться с автором</CardTitle>
                    <CardDescription>
                        Вопросы о приложении, идеи и предложения по сотрудничеству
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 px-5 py-5 sm:px-6">
                    <p className="text-sm text-muted-foreground">
                        Напишите мне в Telegram. Я C# разработчик и открыт к предложениям о работе в IT.
                    </p>
                    <a
                        className={linkClassName}
                        href="https://t.me/sergiuscain"
                        target="_blank"
                        rel="noreferrer"
                    >
                        <Send className="h-4 w-4" />
                        Написать автору
                        <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                </CardContent>
            </Card>

            <Card className="overflow-hidden border-border/70 shadow-sm">
                <CardHeader className="border-b border-border/60 bg-muted/30 px-5 py-5 sm:px-6">
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Heart className="h-4 w-4 text-primary" />
                        Поддержать проект
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 px-5 py-5 sm:px-6">
                    <p className="text-sm text-muted-foreground">
                        Если TimeTracker вам нравится и оказался полезен, можно поддержать его развитие
                        донатом. Это необязательно — спасибо, что пользуетесь приложением.
                    </p>
                    <a
                        className={linkClassName}
                        href="https://boosty.to/sergiuscain"
                        target="_blank"
                        rel="noreferrer"
                    >
                        Поддержать на Boosty
                        <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                </CardContent>
            </Card>
        </main>
    );
}
