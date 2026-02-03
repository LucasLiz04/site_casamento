import 'package:flutter/material.dart';

class StorySection extends StatelessWidget {
  const StorySection({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(80),
      color: Colors.white,
      child: Column(
        children: [
          Text(
            "Nossa História",
            style: Theme.of(context).textTheme.displayMedium,
          ),
          const SizedBox(height: 40),
          Text(
            "Aqui contaremos a bela história do casal. Como se conheceram, o pedido de casamento e todos os momentos especiais que levaram até este grande dia.",
            style: Theme.of(context).textTheme.bodyLarge,
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }
}
