using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("riscVisualizer")]
[assembly: AssemblyProduct("riscVisualizer")]
[assembly: AssemblyCompany("C7 Team")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

internal static class Launcher
{
    static void Run(string folder, string script)
    {
        var start = new ProcessStartInfo {
            FileName = Path.Combine(folder, @"runtime\python.exe"),
            Arguments = "-I -B " + script,
            WorkingDirectory = folder,
            UseShellExecute = false,
            CreateNoWindow = true,
            RedirectStandardError = true
        };
        start.EnvironmentVariables.Remove("TCL_LIBRARY");
        start.EnvironmentVariables.Remove("TK_LIBRARY");
        using (var child = Process.Start(start)) {
            string error = child.StandardError.ReadToEnd();
            child.WaitForExit();
            if (child.ExitCode != 0)
                throw new Exception(script + " exited with code " + child.ExitCode + "\n" + error);
        }
    }

    [STAThread]
    static int Main(string[] args)
    {
        bool verify = args.Length == 1 && args[0] == "--verify";
        string folder = Path.Combine(Path.GetTempPath(), "riscVisualizer-" + Guid.NewGuid().ToString("N"));
        try {
            using (var data = Assembly.GetExecutingAssembly().GetManifestResourceStream("app.zip"))
            using (var zip = new ZipArchive(data, ZipArchiveMode.Read))
                zip.ExtractToDirectory(folder);
            if (verify) {
                Run(folder, @"tests\verify_visualizer.py");
                Run(folder, @"tests\verify.py");
            } else {
                Run(folder, args.Length == 1 && args[0] == "--classic"
                    ? @"app\lab.py" : @"app\visualizer.py");
            }
            return 0;
        } catch (Exception error) {
            if (verify) Console.Error.WriteLine(error);
            else MessageBox.Show(error.Message, "riscVisualizer", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        } finally {
            try { Directory.Delete(folder, true); }
            catch (IOException) {}
            catch (UnauthorizedAccessException) {}
        }
    }
}
