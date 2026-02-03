import 'package:flutter/material.dart';

class TopNavigationBar extends StatelessWidget {
  final VoidCallback onHomeTap;
  final VoidCallback onGiftsTap;
  final VoidCallback onRsvpTap;
  final VoidCallback onLocationTap;

  const TopNavigationBar({
    super.key,
    required this.onHomeTap,
    required this.onGiftsTap,
    required this.onRsvpTap,
    required this.onLocationTap,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 40, vertical: 20),
      color: Colors.white.withValues(alpha: 0.9),
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            _NavBarItem(title: "Início", onTap: onHomeTap),
            const SizedBox(width: 40),
            _NavBarItem(title: "Confirmar Presença", onTap: onRsvpTap),
            const SizedBox(width: 40),
            _NavBarItem(title: "Presentes", onTap: onGiftsTap),
            const SizedBox(width: 40),
            _NavBarItem(title: "Local", onTap: onLocationTap),
          ],
        ),
      ),
    );
  }
}

class _NavBarItem extends StatelessWidget {
  final String title;
  final VoidCallback onTap;

  const _NavBarItem({required this.title, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return MouseRegion(
      cursor: SystemMouseCursors.click,
      child: GestureDetector(
        onTap: onTap,
        child: Text(
          title,
          style: Theme.of(context).textTheme.labelLarge?.copyWith(
            fontWeight: FontWeight.bold,
            letterSpacing: 1.2,
          ),
        ),
      ),
    );
  }
}
