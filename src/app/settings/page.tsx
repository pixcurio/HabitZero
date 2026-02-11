import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import ResetDataDialog from "@/components/settings/reset-data-dialog";
import { AlertTriangle } from "lucide-react";

export default function SettingsPage() {
    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <header>
                <h1 className="text-3xl font-bold font-headline">Settings</h1>
                <p className="text-muted-foreground">Manage your application settings.</p>
            </header>
            
            <Card className="border-destructive/50">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                        Danger Zone
                    </CardTitle>
                    <CardDescription>These actions are irreversible. Please proceed with caution.</CardDescription>
                </CardHeader>
                <CardContent>
                   <div className="p-4 bg-destructive/5 rounded-lg">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="font-semibold text-destructive">Reset Application Data</p>
                                <p className="text-sm text-destructive/90">This will permanently delete all your habit data from this device.</p>
                            </div>
                            <div className="mt-4 sm:mt-0">
                                <ResetDataDialog />
                            </div>
                        </div>
                   </div>
                </CardContent>
            </Card>
        </div>
    );
}
