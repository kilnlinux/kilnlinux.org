// Facts about Kiln Linux, copied from the distro repository (KilnLinuxArch). Update these when
// it changes; every page reads from here.

export const repo = 'https://github.com/kilnlinux/Kiln-Linux';

/** packages/kiln/Cargo.toml. */
export const kilnVersion = '0.1.1';

/** packages/kiln/src/cli.rs: commands and their help text. */
export const commands = [
  { name: 'list', help: 'Active profiles and the packages kiln manages' },
  { name: 'search <query>…', help: 'Search the official repositories (pacman -Ss)' },
  { name: 'profile list', help: 'All profiles kiln can find' },
  { name: 'profile show <profile>', help: 'A profile’s packages and whether they’re installed' },
  { name: 'profile create <name>', help: 'New empty profile in ~/.config/kiln/profiles' },
  { name: 'plan <profile>', help: 'What apply would change; changes nothing' },
  { name: 'apply <profile>', help: 'Install what the profile is missing, mark it active' },
  { name: 'sync', help: 'Apply every active profile again' },
  { name: 'remove <profile>', help: 'Mark a profile inactive (keeps its packages)' },
  { name: 'doctor', help: 'Check pacman, dependencies and profiles' },
  { name: 'export <name> [pkg…]', help: 'Write a profile from the given packages, or from all explicitly installed ones' },
];

/** profiles/*.toml. */
export const profiles = [
  { name: "core", description: "Minimal command-line system", packages: ["networkmanager", "sudo", "nano", "less", "man-db", "zram-generator", "kiln-branding"] },
  { name: "xfce", description: "XFCE desktop environment (X11) with the LightDM login screen", packages: ["xfce4-session", "xfwm4", "xfce4-panel", "xfdesktop", "xfce4-settings", "xfce4-terminal", "thunar", "gvfs", "network-manager-applet", "xfce4-pulseaudio-plugin", "pavucontrol", "xfce4-power-manager", "xfce4-notifyd", "xfce4-screenshooter", "ristretto", "mousepad", "xfce4-appfinder", "xfce4-whiskermenu-plugin", "papirus-icon-theme", "kiln-center", "polkit-gnome", "xorg-server", "lightdm", "lightdm-gtk-greeter", "ttf-dejavu"] },
  { name: "plasma", description: "KDE Plasma desktop environment (Wayland) with the SDDM login screen", packages: ["plasma-desktop", "sddm", "konsole", "dolphin", "plasma-nm", "kscreen", "plasma-pa", "ark", "gwenview", "okular", "spectacle", "noto-fonts"] },
  { name: "gnome", description: "GNOME desktop environment (Wayland) with the GDM login screen", packages: ["gnome-shell", "gdm", "gnome-control-center", "gnome-console", "nautilus", "xdg-desktop-portal-gnome"] },
  { name: "twmx", description: "twmx X11 desktop: polybar, xterm, dmenu, dunst", packages: ["twmx", "xorg-server", "xorg-xinit", "xorg-xrdb", "xorg-xsetroot", "xorg-xrandr", "xorg-xprop", "xterm", "dmenu", "dunst", "polybar", "i3lock", "maim", "ttf-dejavu"] },
  { name: "i3", description: "i3 X11 tiling desktop: i3status, i3lock, xterm, dmenu, dunst", packages: ["i3-wm", "i3status", "i3lock", "maim", "xorg-server", "xorg-xinit", "xorg-xrdb", "xorg-xsetroot", "xorg-xrandr", "xterm", "dmenu", "dunst", "ttf-dejavu"] },
  { name: "sway", description: "Sway Wayland desktop: foot, fuzzel, mako", packages: ["sway", "swaybg", "swaylock", "foot", "fuzzel", "mako", "grim", "slurp", "ttf-dejavu"] },
  { name: "hyprland", description: "Hyprland Wayland tiling desktop: waybar, foot, fuzzel, mako", packages: ["hyprland", "xdg-desktop-portal-hyprland", "waybar", "foot", "fuzzel", "mako", "swaylock", "grim", "slurp", "polkit", "pipewire", "pipewire-pulse", "pipewire-alsa", "wireplumber", "ttf-dejavu"] },
  { name: "apps", description: "Firefox, LibreOffice, VLC", packages: ["firefox", "libreoffice-fresh", "vlc", "vlc-plugins-all"] },
  { name: "audio", description: "PipeWire audio (PulseAudio and ALSA compatible)", packages: ["pipewire", "pipewire-pulse", "pipewire-alsa", "wireplumber"] },
  { name: "developer", description: "Git, compilers, make, debugger", packages: ["git", "base-devel", "gdb"] },
];

/** Known limits, per README.md. */
export const missing = ['a hosted repository for [kiln] packages (they update from GitHub releases instead)', 'broader hardware testing'];


/** Link to a package on archlinux.org. */
export const archPackage = (name: string) => `https://archlinux.org/packages/?q=${encodeURIComponent(name)}`;
