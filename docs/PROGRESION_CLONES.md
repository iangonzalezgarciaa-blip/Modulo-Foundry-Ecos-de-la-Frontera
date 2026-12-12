# Progresión de clones de sombra

Esta progresión sustituye la idea de que el clon de sombra sea una copia completa desde el primer nivel. La técnica se aprende a nivel 11 con Forma en rango Maestro (rango 3); las mejoras se compran por separado con Trazos y exigen nivel, rango y dotes previas. Una dote nunca adelanta por sí sola el nivel ni el rango.

| Escalón | Acceso | Perfil | Capacidades |
|---|---|---|---|
| Sombra efímera | Nivel 11, Forma Maestro (rango 3) | 1 PG, CA del creador −8 (mínimo 8) | Un único ataque con arma; se disipa al resolverlo. No puede usar técnicas de Verbe ni rasgos de clase. |
| Sombra corpórea | Nivel 12, Forma Maestro + Cuerpo de sombra | 25 % de los PG máximos, CA −5 | Permanece hasta el final de la ronda y puede realizar acciones físicas. |
| Sombra canalizadora | Nivel 13 + Canalizador umbrío | 40 % de PG, CA −4 | Puede usar técnicas de Verbe de grado 0–2 con el Verbe transferido. |
| Sombra combatiente | Nivel 15 + Combatiente de sombra | 60 % de PG, CA −3 | Puede usar técnicas de Verbe hasta grado 4. |
| Sombra veterana | Nivel 16 + Veterano de sombra | 70 % de PG, CA −2 | Puede usar técnicas de Verbe hasta grado 8, pero todavía no copia rasgos de clase. |
| Clon verdadero | Nivel 18, Forma Legendario (rango 4) + Clon verdadero | 80 % de PG, CA −1 | Segundo cuerpo autónomo; copia técnicas de Verbe y rasgos de clase. Los recursos se comparten. |
| Clon trascendente | Nivel 20, Forma Mítico (rango 5), Clon trascendente y Ascensión trascendente | 90 % de PG, CA −1 | Casi una copia completa; puede usar técnicas hasta grado 11 y rasgos de clase, sin duplicar recursos. |

**Límite de cuerpos:** las dos primeras etapas permiten 1 clon. Desde Canalizador umbrío, **Clones múltiples** permite 2; la técnica masiva también llega a 2 desde la etapa Combatiente. Solo **Legión**, disponible con Clon verdadero desde nivel 18, eleva el máximo a 3.

## Dotes asociadas

- **Cuerpo de sombra**: abre el cuerpo persistente.
- **Canalizador umbrío**: habilita técnicas de Verbe hasta grado 2.
- **Combatiente de sombra**: amplía el repertorio hasta grado 4 en nivel 15.
- **Veterano de sombra**: abre técnicas hasta grado 8 en nivel 16.
- **Clon verdadero**: culminación de cuerpo autónomo en nivel 18 y rango Legendario.
- **Clon trascendente**: culminación Mítica en nivel 20, con acceso a grado 11; requiere también **Ascensión trascendente**.
- **Clones económicos**: reduce el coste y el mínimo de Verbe por copia hasta Sombra veterana; no abarata clones verdaderos ni trascendentes.
- **Clones múltiples**: añade una copia al máximo.
- **Legión**: desde nivel 18 y rango Legendario permite hasta tres clones de sombra. No concede por sí sola acciones ilimitadas.

La tarjeta de «Clon de sombra» incluye un acceso directo a Dotes con el filtro «clon». La lista conserva las mejoras que el personaje aún no puede comprar; al abrir cada una, la ficha muestra los requisitos y el motivo del bloqueo.

## Automatización ya conectada

- El perfil de cada clon se calcula al crearlo con el nivel, rango Forma, dotes, PG y CA del creador.
- Antes de Clon verdadero, las fichas solo conservan armas y armaduras: no reciben consumibles, herramientas, conjuros ni rasgos de clase. Ningún clon recibe moneda duplicada.
- Desde el escalón canalizador se copian las técnicas de Verbe, pero el uso se bloquea por encima del grado permitido.
- El clon efímero se disipa al resolver un ataque con arma, impacte o falle. Midi-QOL usa RollComplete; sin Midi-QOL se usa el hook nativo de ataque de D&D5e. La solicitud de eliminación pasa por el DM y un ataque cancelado no dispara la disipación.
- Los clones de sombra no reciben más de tres cuerpos por la dote Legión.
- Clon verdadero copia el repertorio y el equipo del creador, pero no su moneda. Cada objeto copiado queda marcado con un identificador único del cuerpo; el sistema rechaza las transferencias por hoja o arrastre para que no se duplique al pasar a otra ficha.
- Los espacios de conjuro, recursos de clase, cargas y cantidades de consumibles y activaciones de dotes/familia se sincronizan entre el creador y todos sus clones verdaderos: gastar desde cualquier cuerpo reduce el saldo compartido. Un descanso del creador repone los usos compartidos.
- El creador y sus clones verdaderos comparten por ronda una Acción, una Acción adicional y una Reacción. El primer cuerpo que usa cada categoría la consume para el grupo. El movimiento sigue siendo individual; fuera de combate no se aplica este límite.
- Los clones elementales y las réplicas sólidas siguen sus reglas anteriores.

## Estado de cierre y comprobación manual

Los cuatro pendientes de implementación de la revisión anterior tienen ya una solución de código:
- La economía de acción se comparte entre creador y clones verdaderos por ronda, con un límite para Acción, Acción adicional y Reacción.
- La sombra efímera se disipa al resolver un ataque con arma tanto con Midi-QOL como con los hooks nativos de ataque de D&D5e; la solicitud de eliminación se delega al DM.
- El equipo de cada clon lleva un identificador por cuerpo que bloquea su transferencia y evita duplicarlo.
- La sincronización bidireccional de espacios, recursos, cargas, consumibles y usos de dotes/familia conserva el menor saldo; el descanso del creador es el que repone el grupo.

La batería automatizada cubre la progresión, el coste/cantidad de clones, el presupuesto compartido de acciones y los diagnósticos de acceso. **La validación visual y de mesa en Foundry 13 sigue siendo una comprobación manual**, no un defecto de implementación que pueda certificarse desde CI: requiere abrir el mundo, crear los clones, gastar recursos desde cada cuerpo, avanzar rondas, descansar y comprobar la disipación en los dos modos. No afirmo que esa prueba manual ya se haya ejecutado.

La intención de diseño es que el nivel 15 ya tenga un clon combatiente avanzado, que el nivel 18 desbloquee el segundo cuerpo real ligeramente inferior al original y que el nivel 20 alcance la culminación Mítica, sin duplicar gratuitamente recursos.