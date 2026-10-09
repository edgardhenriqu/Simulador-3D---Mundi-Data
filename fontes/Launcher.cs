using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;
[assembly: System.Reflection.AssemblyTitle("MundiData 3D")]
[assembly: System.Reflection.AssemblyDescription("Visualizador local do projeto MundiData")]
[assembly: System.Reflection.AssemblyVersion("1.0.0.0")]
class Launcher {
 [STAThread] static void Main() {
  try {
   string root=AppDomain.CurrentDomain.BaseDirectory;
   string runtime=Path.Combine(root,"runtime", "node.exe");
   string server=Path.Combine(root,"server.cjs");
   if(!File.Exists(runtime)||!File.Exists(server)||!File.Exists(Path.Combine(root,"app","index.html"))) throw new Exception("A instalação está incompleta. Extraia novamente o pacote MundiData3D com todas as pastas.");
   // Mesma lista de caminhos do Edge usada em server.cjs (função openApp); mantenha as duas iguais.
   string edge=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),"Microsoft","Edge","Application","msedge.exe");
   string edge64=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),"Microsoft","Edge","Application","msedge.exe");
   string edgeLocal=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Microsoft","Edge","Application","msedge.exe");
   if(!File.Exists(edge)&&!File.Exists(edge64)&&!File.Exists(edgeLocal)) throw new Exception("Este aplicativo precisa do Microsoft Edge para exibir o modelo 3D.");
   var info=new ProcessStartInfo(runtime,"\""+server+"\""){WorkingDirectory=root,UseShellExecute=false,CreateNoWindow=true};
   using(var p=Process.Start(info)){if(p.WaitForExit(1800)&&p.ExitCode!=0)throw new Exception("Não foi possível iniciar o visualizador. Consulte o registro em %LOCALAPPDATA%\\MundiData3D\\aplicativo.log.");}
  } catch(Exception e){MessageBox.Show(e.Message,"MundiData 3D",MessageBoxButtons.OK,MessageBoxIcon.Error);}
 }
}
